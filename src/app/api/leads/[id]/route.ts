import { NextResponse } from 'next/server';
import { z } from 'zod';
import { LeadStatusEnum } from '@/types/lead';
import { loadLeads, saveLeads } from '@/lib/leads/storage';
import { updateLeadStatus } from '@/lib/leads/status';
import { apiError } from '@/lib/api-error';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const leads = await loadLeads();
    const lead = leads.find((l) => l.id === id);

    if (!lead) {
      return apiError(404, 'Lead not found');
    }

    return NextResponse.json({ data: lead });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal error';
    return apiError(500, message);
  }
}

const PatchBodySchema = z.object({
  status: LeadStatusEnum.optional(),
  generatedMessage: z.string().optional(),
  messageChannel: z.enum(['instagram_dm', 'linkedin_inmail']).optional(),
});

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const parsed = PatchBodySchema.parse(body);

    if (parsed.status) {
      const updated = await updateLeadStatus(id, parsed.status);

      if (parsed.generatedMessage !== undefined) {
        const leads = await loadLeads();
        const index = leads.findIndex((l) => l.id === id);
        if (index !== -1) {
          leads[index] = {
            ...leads[index],
            generatedMessage: parsed.generatedMessage,
            ...(parsed.messageChannel && {
              messageChannel: parsed.messageChannel,
            }),
          };
          await saveLeads(leads);
          return NextResponse.json({ data: leads[index] });
        }
      }

      return NextResponse.json({ data: updated });
    }

    if (
      parsed.generatedMessage !== undefined ||
      parsed.messageChannel !== undefined
    ) {
      const leads = await loadLeads();
      const index = leads.findIndex((l) => l.id === id);

      if (index === -1) {
        return apiError(404, 'Lead not found');
      }

      leads[index] = {
        ...leads[index],
        ...(parsed.generatedMessage !== undefined && {
          generatedMessage: parsed.generatedMessage,
        }),
        ...(parsed.messageChannel && {
          messageChannel: parsed.messageChannel,
        }),
      };

      await saveLeads(leads);
      return NextResponse.json({ data: leads[index] });
    }

    return apiError(400, 'No valid fields to update');
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid request', details: err.issues },
        { status: 400 }
      );
    }
    const message = err instanceof Error ? err.message : 'Internal error';
    if (message.includes('not found')) {
      return apiError(404, message);
    }
    if (message.includes('Invalid status transition')) {
      return apiError(422, message);
    }
    return apiError(500, message);
  }
}
