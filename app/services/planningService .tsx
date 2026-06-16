// app/services/planningService.ts
import { PlanningStats, RendezVous } from '../types/planningService';
import api from './api';
import type { PagedResult } from '@/app/types/pagination';


export const planningService = {
  async getRendezVous(params: {
    start?: string;
    end?: string;
    statut?: string;
    pageIndex?: number;
    pageSize?: number;
  }): Promise<PagedResult<RendezVous>> {
    const response = await api.get('/planning/rendezvous', { params });
    return response.data;
  },

  async updateStatut(rdvId: number, statut: string): Promise<void> {
    await api.patch(`/planning/rendezvous/${rdvId}/statut`, { statut });
  },

  async getStats(): Promise<PlanningStats> {
    const response = await api.get('/planning/stats');
    return response.data;
  }
};