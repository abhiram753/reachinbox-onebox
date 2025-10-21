import express from 'express';
import bodyParser from 'body-parser';
import emailsRouter from './emails';
import path from 'path';

export function createServer() {
  const app = express();
  app.use(bodyParser.json({ limit: '1mb' }));
  app.use(bodyParser.urlencoded({ extended: true }));
  app.use('/api/emails', emailsRouter);
  app.get('/health', (_, res) => res.json({ ok: true }));
  app.use('/', express.static(path.join(__dirname, '..', '..', 'frontend')));
  return app;
}
