import { describe, it, expect, vi, afterEach } from 'vitest';
import http from 'http';

import app from '../src/index';
import * as apiClient from '../src/apiClient';

function httpPostJson(host: string, port: number, path: string, body: any) {
  return new Promise<{ status: number; headers: http.IncomingHttpHeaders; body: any }>((resolve, reject) => {
    const payload = JSON.stringify(body);
    const opts: http.RequestOptions = {
      hostname: host,
      port,
      path,
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(payload) },
    };
    const req = http.request(opts, (res) => {
      const chunks: Buffer[] = [];
      res.on('data', (c) => chunks.push(Buffer.from(c)));
      res.on('end', () => {
        const txt = Buffer.concat(chunks).toString('utf8');
        let parsed: any = null;
        try { parsed = JSON.parse(txt); } catch (e) { parsed = txt; }
        resolve({ status: res.statusCode || 0, headers: res.headers, body: parsed });
      });
    });
    req.on('error', reject);
    req.write(payload);
    req.end();
  });
}

describe('POST /optimize integration', () => {
  let server: http.Server | null = null;

  afterEach(async () => {
    vi.restoreAllMocks();
    if (server) {
      await new Promise((r) => server!.close(r));
      server = null;
    }
  });

  it('returns 400 when one product has no positions (end-to-end)', async () => {
    vi.spyOn(apiClient, 'fetchPositions').mockImplementation(async (productId: string) => {
      if (productId === 'product-a') return [];
      if (productId === 'product-b')
        return [ { positionId: 'pos-b-1', x: 1, y: 1, z: 0, productId: 'product-b', quantity: 1 } ];
      return [];
    });

    server = app.listen(0);
    const address = server.address();
    if (!address || typeof address === 'string') throw new Error('Failed to get server address');
    const port = address.port;

    const res = await httpPostJson('127.0.0.1', port, '/optimize', { products: ['product-a', 'product-b'], startingPosition: { x: 0, y: 0, z: 0 } });

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error', 'missing product positions');
    expect(Array.isArray(res.body.missing)).toBe(true);
    expect(res.body.missing).toContain('product-a');
  });
});
