import { GoogleGenerativeAI } from '@google/generative-ai';
import type { Lead } from '@/types/lead';
import { interpolateTemplate, loadTemplates } from './templates';

export class GeminiError extends Error {
  constructor(
    message: string,
    public code?: string
  ) {
    super(message);
    this.name = 'GeminiError';
  }
}

function getClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new GeminiError('GEMINI_API_KEY not configured');
  return new GoogleGenerativeAI(apiKey);
}

export async function generateMessage(
  lead: Lead,
  channel: 'instagram_dm' | 'linkedin_inmail'
): Promise<string> {
  const templates = await loadTemplates();
  const template = templates[channel];

  if (!template) {
    throw new GeminiError(`Template not found for channel: ${channel}`);
  }

  const prompt = interpolateTemplate(template.prompt, {
    name: lead.name,
    company: lead.company ?? 'sua empresa',
    sector: lead.sector ?? 'seu setor',
    bio: lead.bio ?? '',
    role: lead.role ?? '',
  });

  try {
    const genAI = getClient();
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
    const result = await model.generateContent(prompt);
    const text = result.response.text();

    if (text.length > template.maxChars) {
      return text.substring(0, template.maxChars);
    }

    return text;
  } catch (err) {
    if (err instanceof GeminiError) throw err;

    const message = err instanceof Error ? err.message : 'Unknown error';

    if (message.includes('API_KEY_INVALID') || message.includes('401')) {
      throw new GeminiError('Invalid GEMINI_API_KEY', 'API_KEY_INVALID');
    }
    if (message.includes('QUOTA') || message.includes('429')) {
      throw new GeminiError('Gemini API quota exceeded. Try again later.', 'QUOTA_EXCEEDED');
    }
    if (message.includes('MODEL_NOT_FOUND') || message.includes('404')) {
      throw new GeminiError('Gemini model not available. Check model name.', 'MODEL_NOT_FOUND');
    }

    throw new GeminiError(`Gemini API error: ${message}`);
  }
}

export interface BatchOptions {
  force?: boolean;
  delayMs?: number;
}

export async function generateMessagesForLeads(
  leads: Lead[],
  channel: 'instagram_dm' | 'linkedin_inmail',
  options?: BatchOptions
): Promise<Lead[]> {
  const delay = options?.delayMs ?? 6000;
  const results: Lead[] = [];

  for (let i = 0; i < leads.length; i++) {
    const lead = leads[i];

    if (lead.generatedMessage && !options?.force) {
      results.push(lead);
      continue;
    }

    const message = await generateMessage(lead, channel);
    results.push({
      ...lead,
      generatedMessage: message,
      messageChannel: channel,
      messageGeneratedAt: new Date().toISOString(),
      status: 'message_generated' as const,
      statusHistory: [
        ...lead.statusHistory,
        {
          from: lead.status,
          to: 'message_generated' as const,
          at: new Date().toISOString(),
        },
      ],
    });

    // Rate limiting delay between calls (skip after last)
    if (i < leads.length - 1) {
      await new Promise((r) => setTimeout(r, delay));
    }
  }

  return results;
}
