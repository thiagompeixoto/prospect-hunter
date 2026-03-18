'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { Instagram, Linkedin, ArrowUpDown, MessageSquare, Eye } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/status-badge';
import { useLeadsStore } from '@/hooks/use-leads-store';
import type { Lead } from '@/types/lead';

interface LeadsTableProps {
  leads: Lead[];
  onGenerateMessage: (leadId: string) => void;
}

type SortField = 'name' | 'collectedAt' | 'status';
type SortDirection = 'asc' | 'desc';

const PAGE_SIZE = 25;

export function LeadsTable({
  leads,
  onGenerateMessage,
}: LeadsTableProps) {
  const { selectedIds, toggleSelect, selectAll, clearSelection } =
    useLeadsStore();
  const [sortField, setSortField] = useState<SortField>('collectedAt');
  const [sortDir, setSortDir] = useState<SortDirection>('desc');
  const [currentPage, setCurrentPage] = useState(0);

  const sorted = useMemo(() => {
    return [...leads].sort((a, b) => {
      const dir = sortDir === 'asc' ? 1 : -1;
      switch (sortField) {
        case 'name':
          return a.name.localeCompare(b.name) * dir;
        case 'collectedAt':
          return (
            (new Date(a.collectedAt).getTime() -
              new Date(b.collectedAt).getTime()) *
            dir
          );
        case 'status':
          return a.status.localeCompare(b.status) * dir;
        default:
          return 0;
      }
    });
  }, [leads, sortField, sortDir]);

  const totalPages = Math.ceil(sorted.length / PAGE_SIZE);
  const paged = sorted.slice(
    currentPage * PAGE_SIZE,
    (currentPage + 1) * PAGE_SIZE
  );

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDir('asc');
    }
  };

  const allOnPageSelected = paged.every((l) => selectedIds.includes(l.id));

  const handleSelectAll = () => {
    if (allOnPageSelected) {
      clearSelection();
    } else {
      selectAll(paged.map((l) => l.id));
    }
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: '2-digit',
    });
  };

  return (
    <div className="space-y-4">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-10">
              <input
                type="checkbox"
                checked={allOnPageSelected && paged.length > 0}
                onChange={handleSelectAll}
                className="rounded border-border"
              />
            </TableHead>
            <TableHead>
              <button
                onClick={() => toggleSort('name')}
                className="flex items-center gap-1"
              >
                Nome <ArrowUpDown className="size-3" />
              </button>
            </TableHead>
            <TableHead>Fonte</TableHead>
            <TableHead>Empresa/Bio</TableHead>
            <TableHead>Setor</TableHead>
            <TableHead>
              <button
                onClick={() => toggleSort('status')}
                className="flex items-center gap-1"
              >
                Status <ArrowUpDown className="size-3" />
              </button>
            </TableHead>
            <TableHead>
              <button
                onClick={() => toggleSort('collectedAt')}
                className="flex items-center gap-1"
              >
                Data <ArrowUpDown className="size-3" />
              </button>
            </TableHead>
            <TableHead>Ações</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {paged.map((lead) => (
            <TableRow key={lead.id}>
              <TableCell>
                <input
                  type="checkbox"
                  checked={selectedIds.includes(lead.id)}
                  onChange={() => toggleSelect(lead.id)}
                  className="rounded border-border"
                />
              </TableCell>
              <TableCell className="font-medium">{lead.name}</TableCell>
              <TableCell>
                {lead.source === 'instagram' ? (
                  <Instagram className="size-4 text-pink-500" />
                ) : (
                  <Linkedin className="size-4 text-blue-600" />
                )}
              </TableCell>
              <TableCell className="max-w-[200px] truncate text-muted-foreground">
                {lead.company || lead.bio || '-'}
              </TableCell>
              <TableCell className="text-muted-foreground">
                {lead.sector || '-'}
              </TableCell>
              <TableCell>
                <StatusBadge status={lead.status} />
              </TableCell>
              <TableCell className="font-mono text-xs text-muted-foreground">
                {formatDate(lead.collectedAt)}
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    onClick={() => onGenerateMessage(lead.id)}
                    title="Gerar Mensagem"
                  >
                    <MessageSquare className="size-3.5" />
                  </Button>
                  <Link href={`/leads/${lead.id}`}>
                    <Button variant="ghost" size="icon-xs" title="Ver Detalhes">
                      <Eye className="size-3.5" />
                    </Button>
                  </Link>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Mostrando {currentPage * PAGE_SIZE + 1}–
            {Math.min((currentPage + 1) * PAGE_SIZE, sorted.length)} de{' '}
            {sorted.length}
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage === 0}
              onClick={() => setCurrentPage((p) => p - 1)}
            >
              Anterior
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage >= totalPages - 1}
              onClick={() => setCurrentPage((p) => p + 1)}
            >
              Próximo
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
