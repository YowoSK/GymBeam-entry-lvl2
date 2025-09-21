import axios from 'axios';
import { Position } from './types';

const API_KEY = process.env.GYMBEAM_API_KEY;
if (!API_KEY) {
  throw new Error('Missing GYMBEAM_API_KEY environment variable');
}


export const BASE = 'https://api.gymbeam.io/case-study-picking-optimization';

export async function fetchPositions(productId: string): Promise<Position[]> {
  if (!productId) throw new Error('productId is required');
  const url = `${BASE}/products/${encodeURIComponent(productId)}/positions`;
  const res = await axios.get<Position[]>(url, { headers: { 'x-api-key': API_KEY } });
  return res.data ?? [];
}


