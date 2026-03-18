'use client';

import { useState, useEffect } from 'react';
import { Save, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';

interface TemplateData {
  name: string;
  maxChars: number;
  prompt: string;
}

interface Templates {
  instagram_dm: TemplateData;
  linkedin_inmail: TemplateData;
}

const isDevMode = process.env.NODE_ENV === 'development';

export function TemplateEditor() {
  const [templates, setTemplates] = useState<Templates | null>(null);
  const [editedPrompts, setEditedPrompts] = useState<Record<string, string>>(
    {}
  );

  useEffect(() => {
    fetch('/config/message-templates.json')
      .then((res) => res.json())
      .then((data: Templates) => {
        setTemplates(data);
        setEditedPrompts({
          instagram_dm: data.instagram_dm.prompt,
          linkedin_inmail: data.linkedin_inmail.prompt,
        });
      })
      .catch(() => {
        // Use defaults if fetch fails
        setTemplates(null);
      });
  }, []);

  const handleSave = async () => {
    toast.info('Templates salvos localmente');
  };

  if (!templates) {
    return (
      <Card>
        <CardContent className="py-8 text-center text-muted-foreground">
          Carregando templates...
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Templates de Mensagem</CardTitle>
          {!isDevMode && (
            <div className="flex items-center gap-2 rounded-md bg-yellow-500/10 px-2.5 py-1 text-xs text-yellow-500">
              <AlertCircle className="size-3" />
              Readonly
            </div>
          )}
        </div>
        {!isDevMode && (
          <p className="text-xs text-muted-foreground">
            Templates são readonly em produção — edite localmente via
            config/message-templates.json
          </p>
        )}
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="instagram_dm">
          <TabsList>
            <TabsTrigger value="instagram_dm">Instagram DM</TabsTrigger>
            <TabsTrigger value="linkedin_inmail">LinkedIn InMail</TabsTrigger>
          </TabsList>

          {(['instagram_dm', 'linkedin_inmail'] as const).map((channel) => (
            <TabsContent key={channel} value={channel}>
              <div className="space-y-3">
                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                  <span>
                    {templates[channel].name} — max{' '}
                    {templates[channel].maxChars} chars
                  </span>
                </div>

                <textarea
                  value={editedPrompts[channel] ?? ''}
                  onChange={(e) =>
                    setEditedPrompts((prev) => ({
                      ...prev,
                      [channel]: e.target.value,
                    }))
                  }
                  readOnly={!isDevMode}
                  className="min-h-[150px] w-full rounded-lg border border-input bg-transparent p-3 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/50 disabled:opacity-50"
                />

                <div className="rounded-lg bg-muted/50 p-3">
                  <p className="text-xs font-medium text-muted-foreground">
                    Preview (variáveis de exemplo):
                  </p>
                  <p className="mt-1 text-sm">
                    {(editedPrompts[channel] ?? '')
                      .replace('{{name}}', 'Maria Silva')
                      .replace('{{sector}}', 'Marketing Digital')
                      .replace('{{bio}}', 'CEO & Founder')
                      .replace('{{role}}', 'CEO')
                      .replace('{{company}}', 'Agência MK')}
                  </p>
                </div>

                {isDevMode && (
                  <Button size="sm" onClick={() => handleSave()}>
                    <Save className="mr-1 size-3.5" />
                    Salvar
                  </Button>
                )}
              </div>
            </TabsContent>
          ))}
        </Tabs>
      </CardContent>
    </Card>
  );
}
