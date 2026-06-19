'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { toast } from 'react-hot-toast';
import { FaFilter, FaEye, FaEdit, FaTrash, FaBan, FaUserMd, FaFlask } from 'react-icons/fa';
import { useConfirm } from 'react-use-confirming-dialog';
import Pagination from '@/app/ui/Pagination';
import Loading from '@/app/ui/Loading';
import { prescriptionService } from '@/app/services/prescriptionService';
import { Prescription, StatutPrescription, TypePrescription } from '@/app/types/prescription';

const typeLabels: Record<TypePrescription, string> = {
  Médicament: 'Médicament',
  Examen: 'Examen',
  Soin: 'Soin',
  Rééducation: 'Rééducation',
  Régime: 'Régime'
};

const statutColors: Record<StatutPrescription, string> = {
  Active: 'bg-green-100 text-green-800',
  Terminée: 'bg-gray-100 text-gray-800',
  Annulée: 'bg-red-100 text-red-800',
  'En attente': 'bg-yellow-100 text-yellow-800'
};

export default function PrescriptionsList() {
  const router = useRouter();
  const confirm = useConfirm();
  const [pagedData, setPagedData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ type: '', statut: '', idPatient: '', dateStart: '', dateEnd: '' });
  const [showFilters, setShowFilters] = useState(false);
  const [pagination, setPagination] = useState({ pageIndex: 1, pageSize: 10 });

  const fetchData = async () => {
    setLoading(true);
    try {
      let data;
      const hasFilters = filters.type || filters.statut || filters.idPatient || filters.dateStart || filters.dateEnd;
      if (hasFilters) {
        data = await prescriptionService.search({
          type: filters.type as TypePrescription || undefined,
          statut: filters.statut as StatutPrescription || undefined,
          idPatient: filters.idPatient ? parseInt(filters.idPatient) : undefined,
          dateStart: filters.dateStart || undefined,
          dateEnd: filters.dateEnd || undefined
        }, pagination.pageIndex, pagination.pageSize);
      } else {
        data = await prescriptionService.getAll(pagination.pageIndex, pagination.pageSize);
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
  }, [pagination.pageIndex, pagination.pageSize, filters.type, filters.statut, filters.idPatient, filters.dateStart, filters.dateEnd]);

  const handleDelete = async (p: Prescription) => {
    const ok = await confirm({ title: 'Supprimer', message: `Supprimer la prescription ${p.numeroPrescription} ?` });
    if (!ok) return;
    await prescriptionService.delete(p.idPrescription);
    toast.success('Supprimée');
    fetchData();
  };

  const handleAnnuler = async (p: Prescription) => {
    const motif = window.prompt('Motif d\'annulation');
    if (!motif) return;
    await prescriptionService.annuler(p.idPrescription, motif);
    toast.success('Annulée');
    fetchData();
  };

  const goToExamens = (id: number) => {
    if (!id || isNaN(id) || id <= 0) {
      toast.error('ID de prescription invalide');
      return;
    }
    router.push(`/prescriptions/examens/${id}`);
  };

  const goToSoins = (id: number) => {
    if (!id || isNaN(id) || id <= 0) {
      toast.error('ID de prescription invalide');
      return;
    }
    router.push(`/prescriptions/${id}/soins`);
  };

  if (loading) return <Loading />;

  return (
    <div className="space-y-6 p-6 bg-gray-50 min-h-screen">
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex justify-between items-center flex-wrap gap-4">
          <div>
            <h2 className="text-2xl font-bold">Prescriptions</h2>
            <p className="text-sm text-gray-500">{pagedData?.totalCount || 0} prescriptions</p>
          </div>
          <div className="flex gap-3">
            <button onClick={() => setShowFilters(!showFilters)} className="flex items-center gap-2 border px-4 py-2 rounded-lg">
              <FaFilter /> Filtres
            </button>
            <button onClick={() => router.push('/prescriptions/nouveau')} className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg">
              Nouvelle prescription
            </button>
          </div>
        </div>

        {showFilters && (
          <div className="mt-5 border-t pt-5 grid grid-cols-1 md:grid-cols-5 gap-4">
            <select value={filters.type} onChange={e => setFilters({...filters, type: e.target.value})} className="border p-2 rounded">
              <option value="">Tous types</option>
              {Object.values(TypePrescription).map(t => <option key={t} value={t}>{t}</option>)}
            </select>
            <select value={filters.statut} onChange={e => setFilters({...filters, statut: e.target.value})} className="border p-2 rounded">
              <option value="">Tous statuts</option>
              {Object.values(StatutPrescription).map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            <input type="text" placeholder="ID Patient" value={filters.idPatient} onChange={e => setFilters({...filters, idPatient: e.target.value})} className="border p-2 rounded" />
            <input type="date" placeholder="Date début" value={filters.dateStart} onChange={e => setFilters({...filters, dateStart: e.target.value})} className="border p-2 rounded" />
            <input type="date" placeholder="Date fin" value={filters.dateEnd} onChange={e => setFilters({...filters, dateEnd: e.target.value})} className="border p-2 rounded" />
          </div>
        )}
      </div>

      {pagedData?.items?.length === 0 ? (
        <div className="bg-white p-10 text-center rounded">Aucune prescription</div>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold">N°</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold">Patient</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold">Médecin</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold">Type</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold">Description</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold">Statut</th>
                  <th className="px-6 py-3 text-center text-xs font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {pagedData.items.map((p: Prescription) => (
                  <tr key={p.idPrescription} className="hover:bg-gray-50">
                    <td className="px-6 py-4 font-mono text-sm">{p.numeroPrescription}</td>
                    <td className="px-6 py-4">{format(new Date(p.datePrescription), 'dd/MM/yyyy HH:mm')}</td>
                    <td className="px-6 py-4">{p.patientNom} {p.patientPrenom}</td>
                    <td className="px-6 py-4">Dr. {p.medecinNom} {p.medecinPrenom}</td>
                    <td className="px-6 py-4">{typeLabels[p.typePrescription]}</td>
                    <td className="px-6 py-4 max-w-xs truncate">{p.description}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-xs ${statutColors[p.statut]}`}>{p.statut}</span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex justify-center gap-2">
                        <button onClick={() => router.push(`/prescriptions/${p.idPrescription}`)} className="p-2 bg-gray-100 rounded hover:bg-gray-200" title="Voir détails">
                          <FaEye />
                        </button>
                        <button onClick={() => router.push(`/prescriptions/${p.idPrescription}/modifier`)} className="p-2 bg-blue-100 rounded hover:bg-blue-200" title="Modifier">
                          <FaEdit />
                        </button>
                        <button
                          onClick={() => goToExamens(p.idPrescription)}
                          className="p-2 bg-green-100 rounded hover:bg-green-200"
                          title="Voir les examens"
                        >
                          <FaFlask />
                        </button>
                        <button
                          onClick={() => goToSoins(p.idPrescription)}
                          className="p-2 bg-purple-100 rounded hover:bg-purple-200"
                          title="Voir les soins"
                        >
                          <FaUserMd />
                        </button>
                        {p.statut !== 'Annulée' && (
                          <button onClick={() => handleAnnuler(p)} className="p-2 bg-orange-100 rounded hover:bg-orange-200" title="Annuler">
                            <FaBan />
                          </button>
                        )}
                        <button onClick={() => handleDelete(p)} className="p-2 bg-red-100 rounded hover:bg-red-200" title="Supprimer">
                          <FaTrash />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {pagedData.totalPages > 1 && (
            <Pagination pageIndex={pagedData.pageIndex} totalPages={pagedData.totalPages} onPageChange={p => setPagination(prev => ({...prev, pageIndex: p}))} />
          )}
        </div>
      )}
    </div>
  );
}