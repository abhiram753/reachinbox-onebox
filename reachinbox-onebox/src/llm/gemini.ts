import fetch from 'node-fetch';
import { logger } from '../utils/logger';

type Category = 'Interested' | 'Meeting Booked' | 'Not Interested' | 'Spam' | 'Out of Office' | 'Uncategorized';

export async function classifyEmail(text: string): Promise<Category> {
  if (!process.env.GEMINI_API_KEY || !process.env.GEMINI_API_URL) {
    const lowered = text.toLowerCase();
    if (lowered.includes('unsubscribe') || lowered.includes('spam')) return 'Spam';
    if (lowered.includes('meeting') || lowered.includes('schedule')) return 'Meeting Booked';
    if (lowered.includes('interested') || lowered.includes('price') || lowered.includes('pricing')) return 'Interested';
    if (lowered.includes('out of office') || lowered.includes('away')) return 'Out of Office';
    if (lowered.includes('not interested') || lowered.includes('no thanks')) return 'Not Interested';
    return 'Uncategorized';
  }
  // Add real LLM call here when API details are available.
  try {
    const resp = await fetch(process.env.GEMINI_API_URL as string, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${process.env.GEMINI_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: text })
    });
    const j = await resp.json();
    const out = j?.choices?.[0]?.text || j?.output || '';
    const mapped = out.trim().split('\n')[0];
    const allowed = ['Interested','Meeting Booked','Not Interested','Spam','Out of Office','Uncategorized'];
    if (allowed.includes(mapped)) return mapped as Category;
    return 'Uncategorized';
  } catch (e) {
    logger.error('LLM classify error %o', e as object);
    return 'Uncategorized';
  }
}

export async function embedText(text: string): Promise<number[]> {
  if (!process.env.GEMINI_API_KEY || !process.env.GEMINI_API_URL) {
    const h = text.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
    return new Array(128).fill(0).map((_,i)=>((h + i) % 100)/100);
  }
  // Implement real embedding call for your provider here.
  return [];
}
