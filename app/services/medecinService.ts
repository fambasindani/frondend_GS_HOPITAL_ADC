// app/services/medecinService.ts
import api from './api';
import { PagedResult } from '@/app/types/pagination';
import { Medecin, MedecinCreate } from '@/app/types/medecin';
import MedecinDetails from '../components/medecins/MedecinDetails';
import MedecinStats from '../components/medecins/MedecinStats';

export const medecinService = {
  async getAll(pageIndex = 1, pageSize = 10): Promise<PagedResult<Medecin>> {
    const res = await api.get<PagedResult<Medecin>>('/medecins', { params: { pageIndex, pageSize } });
    return res.data;
  },

  async getById(id: number): Promise<Medecin> {
    const res = await api.get<Medecin>(`/medecins/${id}`);
    return res.data;
  },

  async getSimpleList(search = ''): Promise<{ id: number; nom: string; prenom: string }[]> {
    let res;
    if (search) {
      res = await api.get<PagedResult<Medecin>>(`/medecins/recherche/${encodeURIComponent(search)}`, { params: { pageIndex: 1, pageSize: 100 } });
    } else {
      res = await api.get<PagedResult<Medecin>>('/medecins', { params: { pageIndex: 1, pageSize: 100 } });
    }
    return res.data.items.map(m => ({
      id: m.idMedecin,
      nom: m.nom,
      prenom: m.prenom,
    }));
  },

  async create(data: MedecinCreate): Promise<Medecin> {
    const res = await api.post<Medecin>('/medecins', data);
    return res.data;
  },

  async update(id: number, data: Partial<MedecinCreate>): Promise<Medecin> {
    const res = await api.put<Medecin>(`/medecins/${id}`, data);
    return res.data;
  },

  async delete(id: number): Promise<void> {
    await api.delete(`/medecins/${id}`);
  },

  async getStatistiques(): Promise<MedecinStats> {
    const res = await api.get<MedecinStats>('/medecins/statistiques');
    return res.data;
  },


  async getDetails(id: number): Promise<MedecinDetails> {
    const res = await api.get<MedecinDetails>(`/medecins/${id}/details`);
    return res.data;
  },


};