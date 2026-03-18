import { z } from 'zod';

const envSchema = z.object({
  APIFY_TOKEN: z.string().min(1, 'APIFY_TOKEN is required'),
  GEMINI_API_KEY: z.string().min(1, 'GEMINI_API_KEY is required'),
  BLOB_READ_WRITE_TOKEN: z.string().optional(),
});

export const env = envSchema.parse(process.env);
