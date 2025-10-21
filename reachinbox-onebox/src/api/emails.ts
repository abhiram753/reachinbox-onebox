import express from 'express';
import { searchEmails } from '../elastic/client';
import { embedText } from '../llm/gemini';
import { searchVectors } from '../qdrant/client';
import { logger } from '../utils/logger';

const router = express.Router();

router.get('/', async (req, res) => {
  const from = Number(req.query.from || 0);
  const size = Number(req.query.size || 20);
  const q = String(req.query.q || '');
  const account = req.query.account as string | undefined;
  const folder = req.query.folder as string | undefined;
  try {
    const results = await searchEmails(q, account, folder, from, size);
    res.json({ total: typeof results.total === 'number' ? results.total : results.total?.value || 0,hits: results.hits.map((h: any) => h._source),});
  } catch (err) { logger.error(err); res.status(500).json({ error: 'search_failed' }); }
});

router.post('/:id/suggest-reply', async (req, res) => {
  const originalEmail = req.body.emailText;
  if (!originalEmail) return res.status(400).json({ error: 'emailText required' });
  try {
    const qVec = await embedText(originalEmail);
    const vectRes = await searchVectors('product_docs', qVec, 3).catch(()=>({result:[]}));
    const contexts = (vectRes?.result || vectRes?.points || []).slice(0,3).map((p:any)=>p.payload?.text || p.payload || '');
    const suggestion = `Hi,\n\nThanks for reaching out. ${contexts[0] ? 'Note: ' + contexts[0].slice(0,120) : ''}\n\nPlease book a time: https://cal.com/example\n\nRegards`;
    res.json({ reply: suggestion, contexts });
  } catch (e) {
    logger.error('suggest-reply failed %o', e as object);
    res.status(500).json({ error: 'suggestion_failed' });
  }
});

export default router;
