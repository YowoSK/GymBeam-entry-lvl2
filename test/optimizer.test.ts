import { describe, it, expect } from 'vitest';
import { optimizePicking } from '../src/optimizer';
import { Position } from '../src/types';

describe('optimizePicking', () => {
  it('picks single positions for two products', () => {
    const map = new Map<string, Position[]>();
    map.set('product-1', [ { positionId: 'p1a', x: 0, y: 0, z: 0, productId: 'product-1', quantity: 1 } ]);
    map.set('product-2', [ { positionId: 'p2a', x: 3, y: 4, z: 0, productId: 'product-2', quantity: 1 } ]);
    const res = optimizePicking(map, { x: 0, y: 0, z: 0 });
    expect(res.pickingOrder.length).toBe(2);
    expect(res.distance).toBeGreaterThan(0);
  });

  it('chooses nearest position among multiple positions', () => {
    const map = new Map<string, Position[]>();
    map.set('product-1', [
      { positionId: 'p1a', x: 10, y: 10, z: 0, productId: 'product-1', quantity: 1 },
      { positionId: 'p1b', x: 1, y: 1, z: 0, productId: 'product-1', quantity: 1 },
    ]);
    map.set('product-2', [ { positionId: 'p2a', x: 2, y: 2, z: 0, productId: 'product-2', quantity: 1 } ]);
    const res = optimizePicking(map, { x: 0, y: 0, z: 0 });
    expect(res.pickingOrder[0].productId).toBe('product-1');
    expect(res.pickingOrder[0].positionId).toBe('p1b');
  });

  it('skips products with no positions', () => {
    const map = new Map<string, Position[]>();
    map.set('product-1', []);
    map.set('product-2', [ { positionId: 'p2a', x: 2, y: 2, z: 0, productId: 'product-2', quantity: 1 } ]);
    const res = optimizePicking(map, { x: 0, y: 0, z: 0 });
    expect(res.pickingOrder.length).toBe(1);
  });
});
