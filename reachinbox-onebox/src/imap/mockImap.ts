/**
 * Mock IMAP generator to simulate real-time 'mail' events.
 * This avoids using any personal accounts. It exposes a function `startMockImap`
 * that emits 'newMail' events to a provided handler.
 *
 * The mock will:
 *  - Immediately emit a batch of emails (last 30 days snapshot)
 *  - Then emit a new email every 20 seconds (simulating IDLE push)
 */

import EventEmitter from 'events';
import { simpleParser } from 'mailparser';
import { logger } from '../utils/logger';

export const mockImap = new EventEmitter();

const sampleEmails = [
  {
    messageId: 'msg-1',
    from: 'alice@example.com',
    to: ['decoy1@example.com'],
    subject: 'Interested: Pricing details',
    date: new Date(Date.now() - 1000*60*60*24*2).toISOString(),
    text: 'Hi, I am interested in pricing and a demo. Please share next steps.'
  },
  {
    messageId: 'msg-2',
    from: 'bob@example.com',
    to: ['decoy2@example.com'],
    subject: 'Out of Office: On leave',
    date: new Date(Date.now() - 1000*60*60*24*10).toISOString(),
    text: 'I am out of office from Aug 1 to Aug 7.'
  }
];

export function startMockImap() {
  logger.info('Starting Mock IMAP — emitting initial snapshot');
  // Emit initial snapshot (simulate initial sync)
  setTimeout(() => {
    for (const e of sampleEmails) {
      mockImap.emit('newMail', e);
    }
  }, 500);

  // Then emit a new 'Interested' email every 20 seconds
  let counter = 3;
  setInterval(() => {
    const e = {
      messageId: `msg-${counter}`,
      from: `lead${counter}@example.com`,
      to: ['decoy1@example.com'],
      subject: counter % 2 === 0 ? 'Interested: Quick chat' : 'Not interested',
      date: new Date().toISOString(),
      text: counter % 2 === 0 ? `Hello, I'm interested in learning more about your product. Please share pricing.` : `Thanks but not interested.`
    };
    counter++;
    logger.info('Mock IMAP emitting new mail %s', e.messageId);
    mockImap.emit('newMail', e);
  }, 20000);
}
