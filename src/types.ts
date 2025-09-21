export type Position = {
  positionId: string;
  x: number;
  y: number;
  z: number;
  productId: string;
  quantity: number;
};

export type StartingPosition = { x: number; y: number; z: number };

export type OptimizeRequest = {
  products: string[];
  startingPosition: StartingPosition;
};

export type PickingStep = { productId: string; positionId: string };

export type OptimizeResponse = { distance: number; pickingOrder: PickingStep[] };
