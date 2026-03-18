'use client';

import { useState } from 'react';
import { FileJson, FileSpreadsheet } from 'lucide-react';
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

const statusOptions = [
  { value: '', label: 'Todos os Status' },
  { value: 'new', label: 'Novo' },
  { value: 'message_generated', label: 'Msg Gerada' },
  { value: 'contacted', label: 'Contactado' },
  { value: 'replied', label: 'Respondeu' },
  { value: 'converted', label: 'Convertido' },
  { value: 'archived', label: 'Arquivado' },
];

export function ExportSection() {
  const [statusFilter, setStatusFilter] = useState('');

  const handleExport = async (format: 'json' | 'csv') => {
    try {
      const params = new URLSearchParams();
      params.set('format', format);
      if (statusFilter) params.set('status', statusFilter);

      const url = `/api/leads/export?${params.toString()}`;
      const res = await fetch(url);

      if (!res.ok) throw new Error('Erro ao exportar');

      const blob = await res.blob();
      const filename = `leads.${format}`;

      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(a.href);

      toast.success(`Exportado como ${filename}!`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Erro ao exportar');
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Exportação de Dados</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-3">
          <span className="text-sm text-muted-foreground">Filtrar por:</span>
          <Select value={statusFilter} onValueChange={(val) => setStatusFilter(val ?? '')}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Todos os Status" />
            </SelectTrigger>
            <SelectContent>
              {statusOptions.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={() => handleExport('json')}
          >
            <FileJson className="mr-2 size-4" />
            Exportar JSON
          </Button>
          <Button
            variant="outline"
            onClick={() => handleExport('csv')}
          >
            <FileSpreadsheet className="mr-2 size-4" />
            Exportar CSV
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
