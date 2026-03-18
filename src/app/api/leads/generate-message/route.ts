import { NextResponse } from 'next/server';
import { z } from 'zod';
import { generateMessage, GeminiError } from '@/lib/ai/gemini';
import { loadLeads, saveLeads } from '@/lib/leads/storage';

const GenerateMessageSchema = z.object({
  leadId: z.string().uuid(),
  channel: z.enum(['instagram_dm', 'linkedin_inmail']),
  force: z.boolean().optional().default(false),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { leadId, channel, force } = GenerateMessageSchema.parse(body);

    const leads = await loadLeads();
    const index = leads.findIndex((l) => l.id === leadId);

    if (index === -1) {
      return NextResponse.json(
        { error: 'Lead not found', message: `No lead with id: ${leadId}` },
        { status: 404 }
      );
    }

    const lead = leads[index];

    if (lead.generatedMessage && !force) {
      return NextResponse.json({
        data: { message: lead.generatedMessage, lead, skipped: true },
      });
    }

    const message = await generateMessage(lead, channel);

    const updated = {
      ...lead,
      generatedMessage: message,
      messageChannel: channel as 'instagram_dm' | 'linkedin_inmail',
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
    };

    leads[index] = updated;
    await saveLeads(leads);

    return NextResponse.json({ data: { message, lead: updated } });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid request', details: err.issues },
        { status: 400 }
      );
    }
    if (err instanceof GeminiError) {
      const status = err.code === 'QUOTA_EXCEEDED' ? 429 : 500;
      return NextResponse.json(
        { error: err.name, message: err.message, status },
        { status }
      );
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Internal error' },
      { status: 500 }
    );
  }
}
