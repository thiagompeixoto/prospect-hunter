'use client';

import { TemplateEditor } from '@/components/template-editor';
import { ScrapingConfig } from '@/components/scraping-config';
import { ExportSection } from '@/components/export-section';

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Configurações</h1>

      <TemplateEditor />
      <ScrapingConfig />
      <ExportSection />
    </div>
  );
}
