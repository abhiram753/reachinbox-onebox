import { Client } from '@elastic/elasticsearch';
import { logger } from '../utils/logger';
import { EmailDocument } from '../models/email';

const ES_HOST = process.env.ES_HOST || 'http://localhost:9200';
export const esClient = new Client({ node: ES_HOST });

export async function ensureIndex() {
  const index = 'emails';
  const exists = await esClient.indices.exists({ index });
  if (!exists) {
    logger.info('Creating ES index: %s', index);
    await esClient.indices.create({
      index,
      body: {
        mappings: {
          properties: {
            subject: { type: 'text' },
            body: { type: 'text' },
            accountId: { type: 'keyword' },
            folder: { type: 'keyword' },
            date: { type: 'date' },
            aiCategory: { type: 'keyword' },
            uid: { type: 'long' }
          }
        }
      }
    });
  }
}

export async function indexEmail(doc: EmailDocument) {
  return esClient.index({ index: 'emails', id: doc.id, body: doc, refresh: 'wait_for' });
}

export async function updateEmail(id: string, partial: Partial<EmailDocument>) {
  return esClient.update({ index: 'emails', id, body: { doc: partial }, refresh: 'wait_for' });
}

export async function searchEmails(q: string, account?: string, folder?: string, from = 0, size = 20) {
  const must: any[] = [];
  if (q) must.push({ multi_match: { query: q, fields: ['subject', 'body'] } });
  const filter: any[] = [];
  if (account) filter.push({ term: { accountId: account } });
  if (folder) filter.push({ term: { folder } });

  const body: any = {
    from, size,
    query: {
      bool: {
        must: must.length ? must : [{ match_all: {} }],
        filter
      }
    }
  };
  const res = await esClient.search({ index: 'emails', body });
  return res.hits;
}
