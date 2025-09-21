# GymBeam Picking Optimization - Case Study

Simple Node.js + TypeScript HTTP server exposing one endpoint to optimize order picking.

Run:

1. npm install
2. npm run build
3. npm start

Dev:

1. npm install
2. npm run dev

Endpoint:

- POST /optimize
  - body: { products: string[], startingPosition: { x:number,y:number,z:number } }
  - response: { distance: number, pickingOrder: { productId: string, positionId: string }[] }

Environment
-----------
The service requires the external API key to be provided via environment variable `GYMBEAM_API_KEY`.

## Port

The server binds to the port specified by the `PORT` environment variable. If not provided the default is `3000`.

## Errors

If one or more requested products have no known positions from the external API the service will return HTTP 400 with a body containing the missing product ids:

```json
HTTP/1.1 400 Bad Request
{
  "error": "missing product positions",
  "missing": ["product-1","product-2"]
}
```

## Tests

This project uses Vitest for unit tests and a small integration test that exercises the Express app and mocks the external `fetchPositions` call.

From PowerShell in the project root:

```powershell
# install dependencies (dev + prod)
npm install

# run the test suite (unit + integration)
npm test
```

Notes:
- The integration test (`test/integration.optimize.test.ts`) imports the app without starting a network server and uses a mocked `fetchPositions` implementation to verify the 400 response when one or more products have no positions.
- If your environment lacks dev dependencies (for example `supertest`), run `npm install` first. The integration test does not call the real GymBeam API.

Example request:

POST /optimize
{
  "products": ["product-1","product-2"],
  "startingPosition": { "x": 0, "y": 0, "z": 0 }
}

Example response:

{
  "distance": 512,
  "pickingOrder": [
    { "productId": "product-2", "positionId": "position-123" },
    { "productId": "product-1", "positionId": "position-55" }
  ]
}
