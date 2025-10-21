import fetch from 'node-fetch';
import { logger } from './logger';

const SLACK_WEBHOOK = process.env.SLACK_WEBHOOK_URL;
const GENERIC_WEBHOOK = process.env.WEBHOOK_SITE_URL;

export async function notifySlack(subject: string, from: string, link?: string) {
  if (!SLACK_WEBHOOK) {
    logger.info('Slack webhook not configured; skipping Slack notify');
    return;
  }
  try {
    const payload = {
      text: `*New Interested Lead*\n*Subject:* ${subject}\n*From:* ${from}\n${link ? `*Link:* ${link}` : ''}`
    };
    const res = await fetch(SLACK_WEBHOOK, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) logger.warn('Slack notify failed %s', await res.text());
  } catch (e) {
    logger.error('Slack notify error %o', e as object);
  }
}

export async function triggerGenericWebhook(event: string, payload: any) {
  if (!GENERIC_WEBHOOK) { logger.info('Webhook.site not configured; skipping generic webhook'); return; }
  try {
    const res = await fetch(GENERIC_WEBHOOK, {
      method: 'POST',
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify({ event, payload })
    });
    if (!res.ok) logger.warn('Generic webhook failed %s', await res.text());
  } catch (e) {
    logger.error('Generic webhook error %o', e as object);
  }
}
