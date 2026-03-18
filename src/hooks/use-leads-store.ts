import { create } from 'zustand';
import type { Lead } from '@/types/lead';

interface LeadsFilters {
  status: string;
  source: string;
  search: string;
}

interface LeadsState {
  leads: Lead[];
  filters: LeadsFilters;
  selectedIds: string[];
  isLoading: boolean;
  error: string | null;
  setLeads: (leads: Lead[]) => void;
  setFilter: (key: keyof LeadsFilters, value: string) => void;
  resetFilters: () => void;
  toggleSelect: (id: string) => void;
  selectAll: (ids: string[]) => void;
  clearSelection: () => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

const defaultFilters: LeadsFilters = {
  status: '',
  source: '',
  search: '',
};

export const useLeadsStore = create<LeadsState>((set) => ({
  leads: [],
  filters: { ...defaultFilters },
  selectedIds: [],
  isLoading: true,
  error: null,
  setLeads: (leads) => set({ leads }),
  setFilter: (key, value) =>
    set((state) => ({
      filters: { ...state.filters, [key]: value },
    })),
  resetFilters: () => set({ filters: { ...defaultFilters } }),
  toggleSelect: (id) =>
    set((state) => ({
      selectedIds: state.selectedIds.includes(id)
        ? state.selectedIds.filter((sid) => sid !== id)
        : [...state.selectedIds, id],
    })),
  selectAll: (ids) => set({ selectedIds: ids }),
  clearSelection: () => set({ selectedIds: [] }),
  setLoading: (loading) => set({ isLoading: loading }),
  setError: (error) => set({ error }),
}));
