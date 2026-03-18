'use client';

import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useLeadsStore } from '@/hooks/use-leads-store';

const statusOptions = [
  { value: '', label: 'Todos os Status' },
  { value: 'new', label: 'Novo' },
  { value: 'message_generated', label: 'Msg Gerada' },
  { value: 'contacted', label: 'Contactado' },
  { value: 'replied', label: 'Respondeu' },
  { value: 'converted', label: 'Convertido' },
  { value: 'archived', label: 'Arquivado' },
];

const sourceOptions = [
  { value: '', label: 'Todas as Fontes' },
  { value: 'instagram', label: 'Instagram' },
  { value: 'linkedin', label: 'LinkedIn' },
];

export function FilterBar() {
  const { filters, setFilter } = useLeadsStore();
  const [searchInput, setSearchInput] = useState(filters.search);

  useEffect(() => {
    const timer = setTimeout(() => {
      setFilter('search', searchInput);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput, setFilter]);

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <div className="relative flex-1">
        <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Buscar por nome, empresa ou setor..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          className="pl-8"
        />
      </div>

      <Select
        value={filters.status}
        onValueChange={(val) => setFilter('status', val ?? '')}
      >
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

      <Select
        value={filters.source}
        onValueChange={(val) => setFilter('source', val ?? '')}
      >
        <SelectTrigger className="w-[160px]">
          <SelectValue placeholder="Todas as Fontes" />
        </SelectTrigger>
        <SelectContent>
          {sourceOptions.map((opt) => (
            <SelectItem key={opt.value} value={opt.value}>
              {opt.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
