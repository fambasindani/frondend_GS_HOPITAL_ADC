'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import { useConfirm } from 'react-use-confirming-dialog';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import {
  FaHospitalUser, FaPlus, FaEdit, FaTrash, FaEye, FaFilter, FaUserMd, FaBed, FaHeartbeat
} from 'react-icons/fa';

import Pagination from '@/app/ui/Pagination';
import Loading from '@/app/ui/Loading';
import { hospitalisationService } from '@/app/services/hospitalisationService';
import { Hospitalisation, StatutHospitalisation } from '@/app/types/hospitalisation';

const statutColors: Record<StatutHospitalisation, string> = {
  En_cours: 'bg-blue-100 text-blue-800',
  Terminée: 'bg-green-100 text-green-800',
  Transféré: 'bg-yellow-100 text-yellow-800',
  Décédé: 'bg-red-100 text-red-800',
  Sortie_contre_avis: 'bg-orange-100 text-orange-800'
};

export default function HospitalisationList() {
  const router = useRouter();
  const confirm = useConfirm();

  const [pagedData, setPagedData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ statut: '', idPatient: '', dateStart: '', dateEnd: '' });
  const [showFilters, setShowFilters] = useState(false);
  const [pagination, setPagination] = useState({ pageIndex: 1, pageSize: 10 });

  const fetchData = async () => {
    setLoading(true);
    try {
      let data;
      const hasFilters = filters.statut || filters.idPatient || filters.dateStart || filters.dateEnd;
      if (hasFilters) {
        data = await hospitalisationService.search({
          statut: filters.statut as StatutHospitalisation || undefined,
          idPatient: filters.idPatient ? parseInt(filters.idPatient) : undefined,
          dateStart: filters.dateStart || undefined,
          dateEnd: filters.dateEnd || undefined
        }, pagination.pageIndex, pagination.pageSize);
      } else {
        data = await hospitalisationService.getAll(pagination.pageIndex, pagination.pageSize);
      }
      setPagedData(data);
    } catch (error) {
      toast.error('Erreur de chargement');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [pagination.pageIndex, pagination.pageSize, filters.statut, filters.idPatient, filters.dateStart, filters.dateEnd]);

  const handleDelete = async (h: Hospitalisation) => {
    const ok = await confirm({
      title: 'Suppression',
      message: `Supprimer l'hospitalisation ${h.numeroAdmission} ?`
    });
    if (!ok) return;
    await hospitalisationService.delete(h.idHospitalisation);
    toast.success('Supprimée');
    fetchData();
  };

  if (loading) return <Loading />;

  return (
    <div className="space-y-6 p-6 bg-gray-50 min-h-screen">
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex justify-between items-center flex-wrap gap-4">
          <div>
            <h2 className="text-2xl font-bold">Hospitalisations</h2>
            <p className="text-sm text-gray-500">{pagedData?.totalCount || 0} admissions</p>
          </div>
          <div className="flex gap-3">
            <button onClick={() => setShowFilters(!showFilters)} className="flex items-center gap-2 border px-4 py-2 rounded-lg">
              <FaFilter /> Filtres
            </button>
            <button onClick={() => router.push('/patients/hospitalisations/nouveau')} className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg">
              <FaPlus /> Nouvelle admission
            </button>
          </div>
        </div>

        {showFilters && (
          <div className="mt-5 border-t pt-5 grid grid-cols-1 md:grid-cols-4 gap-4">
            <select value={filters.statut} onChange={e => setFilters({...filters, statut: e.target.value})} className="border p-2 rounded">
              <option value="">Tous statuts</option>
              {Object.values(StatutHospitalisation).map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            <input type="text" placeholder="ID Patient" value={filters.idPatient} onChange={e => setFilters({...filters, idPatient: e.target.value})} className="border p-2 rounded" />
            <input type="date" placeholder="Date début" value={filters.dateStart} onChange={e => setFilters({...filters, dateStart: e.target.value})} className="border p-2 rounded" />
            <input type="date" placeholder="Date fin" value={filters.dateEnd} onChange={e => setFilters({...filters, dateEnd: e.target.value})} className="border p-2 rounded" />
          </div>
        )}
      </div>

      {pagedData?.items?.length === 0 ? (
        <div className="bg-white p-10 text-center rounded">Aucune hospitalisation</div>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="min-w-full divide-y">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold">N° Admission</th>
                <th className="px-6 py-3 text-left text-xs font-semibold">Patient</th>
                <th className="px-6 py-3 text-left text-xs font-semibold">Médecin responsable</th>
                <th className="px-6 py-3 text-left text-xs font-semibold">Chambre</th>
                <th className="px-6 py-3 text-left text-xs font-semibold">Date admission</th>
                <th className="px-6 py-3 text-left text-xs font-semibold">Statut</th>
                <th className="px-6 py-3 text-center text-xs font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {pagedData.items.map((h: Hospitalisation) => (
                <tr key={h.idHospitalisation} className="hover:bg-gray-50">
                  <td className="px-6 py-4 font-mono text-sm">{h.numeroAdmission}</td>
                  <td className="px-6 py-4">{h.patientNom} {h.patientPrenom}</td>
                  <td className="px-6 py-4">{h.medecinNom} {h.medecinPrenom}</td>
                  <td className="px-6 py-4">{h.chambreNumero || '-'}</td>
                  <td className="px-6 py-4">{format(new Date(h.dateAdmission), 'dd/MM/yyyy HH:mm')}</td>
                  <td className="px-6 py-4"><span className={`px-2 py-1 rounded-full text-xs ${statutColors[h.statut]}`}>{h.statut}</span></td>
                  <td className="px-6 py-4 text-center">
                    <div className="flex justify-center gap-2">
                      <button onClick={() => router.push(`/patients/hospitalisations/${h.idHospitalisation}`)} className="p-2 bg-gray-100 rounded">
                        <FaEye />
                      </button>
                      <button onClick={() => router.push(`/patients/hospitalisations/${h.idHospitalisation}/modifier`)} className="p-2 bg-blue-100 rounded">
                        <FaEdit />
                      </button>
                      <button onClick={() => handleDelete(h)} className="p-2 bg-red-100 rounded">
                        <FaTrash />
                      </button>
                      <button
                        onClick={() => router.push(`/patients/hospitalisations/${h.idHospitalisation}/constantes`)}
                        className="p-2 bg-purple-100 rounded hover:bg-purple-200"
                        title="Constantes vitales"
                      >
                        <FaHeartbeat />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {pagedData.totalPages > 1 && (
            <Pagination
              pageIndex={pagedData.pageIndex}
              totalPages={pagedData.totalPages}
              onPageChange={p => setPagination(prev => ({ ...prev, pageIndex: p }))}
            />
          )}
        </div>
      )}
    </div>
  );
}