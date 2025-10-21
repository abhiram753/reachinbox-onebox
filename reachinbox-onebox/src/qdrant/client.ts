import fetch from 'node-fetch';
import { logger } from '../utils/logger';
const QDRANT_URL = process.env.QDRANT_URL || 'http://localhost:6333';

export async function upsertVectors(collection: string, points: any[]) {
  const url = `${QDRANT_URL}/collections/${collection}/points?wait=true`;
  const res = await fetch(url, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ points })
  });
  if (!res.ok) {
    const t = await res.text();
    logger.error('Qdrant upsert error %s', t);
    throw new Error('qdrant_upsert_failed');
  }
  return res.json();
}

export async function searchVectors(collection: string, vector: number[], top = 3) {
  const url = `${QDRANT_URL}/collections/${collection}/points/search`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ vector, top })
  });
  if (!res.ok) {
    const t = await res.text();
    logger.error('Qdrant search error %s', t);
    throw new Error('qdrant_search_failed');
  }
  return res.json();
}
