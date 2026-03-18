import { z } from 'zod';

export const LeadStatusEnum = z.enum([
  'new',
  'message_generated',
  'contacted',
  'replied',
  'converted',
  'archived',
]);

export type LeadStatus = z.infer<typeof LeadStatusEnum>;

export const LeadSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  source: z.enum(['instagram', 'linkedin']),
  sources: z.array(z.enum(['instagram', 'linkedin'])).optional(),
  profileUrl: z.string().url(),
  profileUrls: z.record(z.string(), z.string().url()).optional(),
  bio: z.string().optional(),
  company: z.string().optional(),
  role: z.string().optional(),
  sector: z.string().optional(),
  location: z.string().optional(),
  followers: z.number().optional(),
  email: z.string().email().optional(),
  status: LeadStatusEnum.default('new'),
  statusHistory: z
    .array(
      z.object({
        from: LeadStatusEnum,
        to: LeadStatusEnum,
        at: z.string().datetime(),
      })
    )
    .default([]),
  generatedMessage: z.string().optional(),
  messageChannel: z.enum(['instagram_dm', 'linkedin_inmail']).optional(),
  messageGeneratedAt: z.string().datetime().optional(),
  collectedAt: z.string().datetime(),
  metadata: z.record(z.string(), z.unknown()).optional(),
});

export type Lead = z.infer<typeof LeadSchema>;
