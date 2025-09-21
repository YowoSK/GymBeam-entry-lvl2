import { Position, StartingPosition, PickingStep, OptimizeResponse } from './types';

function euclideanDistance(a: { x: number; y: number; z: number }, b: { x: number; y: number; z: number }) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  const dz = a.z - b.z;
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

export function optimizePicking(
  positionsByProduct: Map<string, Position[]>,
  starting: StartingPosition
): OptimizeResponse {
  const remaining = new Set(positionsByProduct.keys());
  const current = { ...starting };
  const route: PickingStep[] = [];
  let totalDistance = 0;

  while (remaining.size > 0) {
    let bestChoice: { productId: string; pos: Position } | null = null;

    for (const productId of remaining) {
      const candidates = positionsByProduct.get(productId) || [];
      if (candidates.length === 0) continue;

      for (const candidate of candidates) {
        const d = euclideanDistance(current, candidate);
        if (!bestChoice || d < euclideanDistance(current, bestChoice.pos)) {
          bestChoice = { productId, pos: candidate };
        }
      }
    }

    if (!bestChoice) break;

    totalDistance += euclideanDistance(current, bestChoice.pos);
    route.push({ productId: bestChoice.productId, positionId: bestChoice.pos.positionId });

    current.x = bestChoice.pos.x;
    current.y = bestChoice.pos.y;
    current.z = bestChoice.pos.z;

    remaining.delete(bestChoice.productId);
  }

  return { distance: Math.round(totalDistance), pickingOrder: route };
}
