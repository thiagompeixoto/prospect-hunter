import { readFile } from 'fs/promises';
import path from 'path';

export interface MessageTemplate {
  name: string;
  maxChars: number;
  prompt: string;
}

export type TemplateMap = Record<string, MessageTemplate>;

let cachedTemplates: TemplateMap | null = null;

export async function loadTemplates(): Promise<TemplateMap> {
  if (cachedTemplates) return cachedTemplates;

  const filePath = path.join(process.cwd(), 'config', 'message-templates.json');
  const content = await readFile(filePath, 'utf-8');
  cachedTemplates = JSON.parse(content) as TemplateMap;
  return cachedTemplates;
}

export function interpolateTemplate(
  template: string,
  variables: Record<string, string>
): string {
  return template.replace(/\{\{(\w+)\}\}/g, (match, key: string) => {
    return variables[key] ?? match;
  });
}
