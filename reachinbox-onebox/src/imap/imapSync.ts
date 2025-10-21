import { mockImap, startMockImap } from './mockImap';
import { indexEmail, updateEmail } from '../elastic/client';
import { classifyEmail } from '../llm/gemini';
import { notifySlack, triggerGenericWebhook } from '../utils/slack';
import { EmailDocument } from '../models/email';
import { logger } from '../utils/logger';

export class ImapSync {
  constructor() {
    // subscribe to mock IMAP events
    mockImap.on('newMail', (raw: any) => this.onNewMail(raw));
  }

  start() {
    // start the mock producer
    startMockImap();
  }

  private async onNewMail(raw: any) {
    try {
      const id = raw.messageId || `generated-${Date.now()}`;
      const doc: EmailDocument = {
        id,
        accountId: (raw.to && raw.to[0]) || 'decoy@example.com',
        folder: 'INBOX',
        subject: raw.subject || '(no subject)',
        body: raw.text || '',
        from: raw.from || '',
        to: raw.to || [],
        date: raw.date || new Date().toISOString(),
        aiCategory: 'Uncategorized',
        indexedAt: new Date().toISOString(),
        uid: undefined
      };
      await indexEmail(doc);
      const category = await classifyEmail(doc.body);
      await updateEmail(doc.id, { aiCategory: category, indexedAt: new Date().toISOString() });
      if (category === 'Interested') {
        await notifySlack(doc.subject, doc.from, undefined);
        await triggerGenericWebhook('InterestedLead', doc);
      }
      logger.info('Processed mock mail %s -> %s', doc.id, category);
    } catch (e) {
      logger.error('Error processing mock mail %o', e as object);
    }
  }
}
