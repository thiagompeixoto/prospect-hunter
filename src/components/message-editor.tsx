'use client';

import { useState } from 'react';
import { Copy, RefreshCw, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';

interface MessageEditorProps {
  leadId: string;
  message: string | undefined;
  channel: 'instagram_dm' | 'linkedin_inmail' | undefined;
  onUpdate: () => void;
}

export function MessageEditor({
  leadId,
  message,
  channel,
  onUpdate,
}: MessageEditorProps) {
  const [text, setText] = useState(message ?? '');
  const [selectedChannel, setSelectedChannel] = useState<string>(
    channel ?? 'instagram_dm'
  );
  const [isEditing, setIsEditing] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const handleGenerate = async () => {
    setIsGenerating(true);
    try {
      const res = await fetch('/api/leads/generate-message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          leadId,
          channel: selectedChannel,
          force: true,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || 'Erro ao gerar mensagem');
      }

      const json = await res.json();
      setText(json.data.message);
      toast.success('Mensagem gerada com sucesso!');
      onUpdate();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Erro ao gerar');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const res = await fetch(`/api/leads/${leadId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          generatedMessage: text,
          messageChannel: selectedChannel,
        }),
      });

      if (!res.ok) throw new Error('Erro ao salvar');
      toast.success('Mensagem salva!');
      setIsEditing(false);
      onUpdate();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Erro ao salvar');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success('Copiado!', {
        description: 'Mensagem copiada para o clipboard.',
      });
    } catch {
      toast.error('Erro ao copiar para o clipboard');
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Mensagem Gerada</CardTitle>
          <Select
            value={selectedChannel}
            onValueChange={(val) => { if (val) setSelectedChannel(val); }}
          >
            <SelectTrigger className="w-[180px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="instagram_dm">Instagram DM</SelectItem>
              <SelectItem value="linkedin_inmail">LinkedIn InMail</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {isEditing ? (
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="min-h-[120px] w-full rounded-lg border border-input bg-transparent p-3 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/50"
            placeholder="Escreva ou gere uma mensagem..."
          />
        ) : (
          <div className="min-h-[120px] rounded-lg bg-muted/50 p-3 text-sm whitespace-pre-wrap">
            {text || (
              <span className="text-muted-foreground italic">
                Nenhuma mensagem gerada ainda. Clique em &quot;Regenerar&quot;
                para criar uma.
              </span>
            )}
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          {isEditing ? (
            <>
              <Button size="sm" onClick={handleSave} disabled={isSaving}>
                <Save className="mr-1 size-3.5" />
                Salvar
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setText(message ?? '');
                  setIsEditing(false);
                }}
              >
                Cancelar
              </Button>
            </>
          ) : (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsEditing(true)}
            >
              Editar
            </Button>
          )}

          <Button
            variant="outline"
            size="sm"
            onClick={handleGenerate}
            disabled={isGenerating}
          >
            <RefreshCw
              className={`mr-1 size-3.5 ${isGenerating ? 'animate-spin' : ''}`}
            />
            Regenerar
          </Button>

          {text && (
            <Button variant="outline" size="sm" onClick={handleCopy}>
              <Copy className="mr-1 size-3.5" />
              Copiar
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
