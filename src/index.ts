import 'dotenv/config';
import express, { Request, Response } from 'express';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { fetchPositions } from './apiClient';
import { optimizePicking } from './optimizer';
import { OptimizeRequest } from './types';

const app = express();

app.use(helmet());
app.use(express.json({ limit: '10kb' }));
const limiter = rateLimit({ windowMs: 60 * 1000, max: 60 });
app.use(limiter);

app.get('/health', (_req: Request, res: Response) => res.json({ status: 'ok' }));

app.get('/', (_req: Request, res: Response) => {
  res.send({
    service: 'GymBeam Picking Optimizer',
    version: '1.0.0',
    endpoints: { health: '/health', optimize: { method: 'POST', path: '/optimize' } },
    note: 'POST /optimize is the primary endpoint; GET /optimize exists for convenience and testing.',
  });
});

app.post('/optimize', async (req: Request, res: Response) => {
  const body = req.body as OptimizeRequest;
  if (
    !body ||
    !Array.isArray(body.products) ||
    !body.startingPosition ||
    typeof body.startingPosition.x !== 'number' ||
    typeof body.startingPosition.y !== 'number' ||
    typeof body.startingPosition.z !== 'number'
  ) {
    return res.status(400).json({ error: 'invalid request' });
  }

  if (body.products.length === 0 || body.products.length > 100) {
    return res.status(400).json({ error: 'products list must contain 1..100 items' });
  }

  try {
    const unique = Array.from(new Set(body.products));
    const fetches = unique.map((p) =>
      fetchPositions(p)
        .then((arr) => ({ p, arr }))
        .catch((e) => {
          console.warn(`fetchPositions failed for ${p}: ${e && e.message ? e.message : String(e)}`);
          return { p, arr: [] };
        })
    );
    const results = await Promise.all(fetches);
    const map = new Map<string, any[]>();
    const missing: string[] = [];
    for (const r of results) {
      map.set(r.p, r.arr);
      if (!r.arr || r.arr.length === 0) missing.push(r.p);
    }

    if (missing.length > 0) {
      return res.status(400).json({ error: 'missing product positions', missing });
    }

    const optimized = optimizePicking(map, body.startingPosition);
    res.json(optimized);
  } catch (err) {
    console.error('Unexpected server error', (err && (err as Error).message) || err);
    res.status(500).json({ error: 'internal server error' });
  }
});

app.get('/optimize', async (req: Request, res: Response) => {
  const { products, x, y, z } = req.query;
  if (!products) {
    return res.json({
      usage: 'GET /optimize?products=product-1,product-2&x=0&y=0&z=0',
      note: 'POST /optimize with JSON body is preferred for real requests',
    });
  }

  const prodList = String(products).split(',').map((s) => s.trim()).filter(Boolean);
  const sx = Number(x);
  const sy = Number(y);
  const sz = Number(z);
  if (prodList.length === 0 || Number.isNaN(sx) || Number.isNaN(sy) || Number.isNaN(sz)) {
    return res.status(400).json({ error: 'invalid query parameters' });
  }

  const body = { products: prodList, startingPosition: { x: sx, y: sy, z: sz } };
  try {
    const unique = Array.from(new Set(body.products));
    const fetches = unique.map((p) =>
      fetchPositions(p)
        .then((arr) => ({ p, arr }))
        .catch((e) => {
          console.warn(`fetchPositions failed for ${p}: ${e && e.message ? e.message : String(e)}`);
          return { p, arr: [] };
        })
    );
    const results = await Promise.all(fetches);
    const map = new Map<string, any[]>();
    const missing: string[] = [];
    for (const r of results) {
      map.set(r.p, r.arr);
      if (!r.arr || r.arr.length === 0) missing.push(r.p);
    }

    if (missing.length > 0) return res.status(400).json({ error: 'missing product positions', missing });

    const optimized = optimizePicking(map, body.startingPosition);
    return res.json(optimized);
  } catch (err) {
    console.error('GET /optimize error', err);
    return res.status(500).json({ error: 'internal server error' });
  }
});

const port = process.env.PORT ? Number(process.env.PORT) : 3000;

if (require.main === module) {
  app.listen(port, () => console.log(`Server listening on port ${port}`));
}

export default app;
