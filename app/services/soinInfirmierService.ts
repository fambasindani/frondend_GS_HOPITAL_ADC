import api from './api';
import { SoinInfirmier , SoinInfirmierRequest} from '../types/soin';
import { PagedResult } from '../types/pagination';


export const soinInfirmierService = {
  async getByHospitalisation(hospitalisationId: number): Promise<SoinInfirmier[]> {
    const res = await api.get(`/soins-infirmiers/hospitalisation/${hospitalisationId}`);
    return res.data;
  },
  async getById(id: number): Promise<SoinInfirmier> {
    const res = await api.get(`/soins-infirmiers/${id}`);
    return res.data;
  },
  async search(params: any): Promise<PagedResult<SoinInfirmier>> {
  const res = await api.get('/soins-infirmiers/search', { params });
  return res.data;
},
  async create(data: SoinInfirmierRequest): Promise<SoinInfirmier> {
    const res = await api.post('/soins-infirmiers', data);
    return res.data;
  },
  async update(id: number, data: SoinInfirmierRequest): Promise<SoinInfirmier> {
    const res = await api.put(`/soins-infirmiers/${id}`, data);
    return res.data;
  },
  async delete(id: number): Promise<void> {
    await api.delete(`/soins-infirmiers/${id}`);
  }
};