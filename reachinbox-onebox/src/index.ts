import { createServer } from './api/server';
import { ensureIndex } from './elastic/client';
import { ImapSync } from './imap/imapSync';
import { logger } from './utils/logger';

async function main() {
  await ensureIndex();
  const imap = new ImapSync();
  imap.start();

  const app = createServer();
  const port = Number(process.env.PORT || 3000);
  app.listen(port, () => logger.info(`Server listening on ${port}`));
}

main().catch(err=>{ console.error(err); process.exit(1); });
