'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import { FaPlus, FaEdit, FaTrash, FaEye, FaFilter, FaBoxes } from 'react-icons/fa';
import { useConfirm } from 'react-use-confirming-dialog';
import Pagination from '@/app/ui/Pagination';
import Loading from '@/app/ui/Loading';
import { lotService } from '@/app/services/lotService';
import { LotMedicament, StatutLot } from '@/app/types/lot';
import LotFormModal from './LotFormModal';
import { medicamentService } from '@/app/services/medicamentService';

export default function LotsList() {
  const router = useRouter();
  const confirm = useConfirm();
  const [pagedData, setPagedData] = useState<{ items: LotMedicament[]; totalCount: number; pageIndex: number; totalPages: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const [filterMedicamentId, setFilterMedicamentId] = useState<number | undefined>(undefined);
  const [filterNumeroLot, setFilterNumeroLot] = useState('');
  const [filterStatut, setFilterStatut] = useState<StatutLot | undefined>(undefined);
  const [showFilters, setShowFilters] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingLot, setEditingLot] = useState<LotMedicament | null>(null);
  const [pagination, setPagination] = useState({ pageIndex: 1, pageSize: 10 });
  const [medicaments, setMedicaments] = useState<{ id: number; nom: string }[]>([]);

  useEffect(() => {
    medicamentService.getAll(1, 100).then(res => {
      setMedicaments(res.items.map(m => ({ id: m.idMedicament, nom: m.nomCommercial })));
    }).catch(console.error);
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const data = await lotService.search({
        idMedicament: filterMedicamentId,
        numeroLot: filterNumeroLot || undefined,
        statut: filterStatut,
        pageIndex: pagination.pageIndex,
        pageSize: pagination.pageSize,
      });
      setPagedData(data);
    } catch (error) {
      toast.error('Erreur de chargement');
      setPagedData({ items: [], totalCount: 0, pageIndex: 1, totalPages: 0 });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [pagination.pageIndex, pagination.pageSize, filterMedicamentId, filterNumeroLot, filterStatut]);

  const handleDelete = async (lot: LotMedicament) => {
    const ok = await confirm({ title: 'Supprimer', message: `Supprimer le lot ${lot.numeroLot} ?` });
    if (!ok) return;
    try {
      await lotService.delete(lot.idLot);
      toast.success('Lot supprimé');
      fetchData();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Erreur');
    }
  };

  const handleEdit = (lot: LotMedicament) => {
    setEditingLot(lot);
    setShowModal(true);
  };

  const handleAdd = () => {
    setEditingLot(null);
    setShowModal(true);
  };

  const handleModalClose = () => {
    setShowModal(false);
    setEditingLot(null);
    fetchData();
  };

  if (loading) return <Loading />;
  if (!pagedData) return <div className="p-6 text-center">Aucune donnée</div>;

  return (
    <div className="space-y-6 p-6 bg-gray-50 min-h-screen">
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex flex-col md:flex-row justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold">Lots de médicaments</h2>
            <p className="text-sm text-gray-500">{pagedData.totalCount} lots</p>
          </div>
          <div className="flex gap-3">
            <button onClick={() => setShowFilters(!showFilters)} className="flex items-center gap-2 border px-4 py-2 rounded-lg">
              <FaFilter /> Filtres
            </button>
            <button onClick={handleAdd} className="bg-indigo-600 text-white px-4 py-2 rounded-lg flex items-center gap-2">
              <FaPlus /> Nouveau lot
            </button>
          </div>
        </div>

        {showFilters && (
          <div className="mt-6 border-t pt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
            <select
              value={filterMedicamentId ?? ''}
              onChange={(e) => setFilterMedicamentId(e.target.value ? Number(e.target.value) : undefined)}
              className="border rounded-md p-2"
            >
              <option value="">Tous médicaments</option>
              {medicaments.map(m => (
                <option key={m.id} value={m.id}>{m.nom}</option>
              ))}
            </select>
            <input
              type="text"
              placeholder="Numéro de lot..."
              value={filterNumeroLot}
              onChange={(e) => setFilterNumeroLot(e.target.value)}
              className="border rounded-md p-2"
            />
            <select
              value={filterStatut ?? ''}
              onChange={(e) => setFilterStatut(e.target.value ? (e.target.value as StatutLot) : undefined)}
              className="border rounded-md p-2"
            >
              <option value="">Tous statuts</option>
              {Object.values(StatutLot).map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        )}
      </div>

      {pagedData.items.length === 0 ? (
        <div className="bg-white p-10 text-center rounded">Aucun lot</div>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold">Médicament</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold">Numéro lot</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold">Fournisseur</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold">Péremption</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold">Qté restante</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold">Statut</th>
                  <th className="px-6 py-3 text-center text-xs font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {pagedData.items.map((lot) => (
                  <tr key={lot.idLot} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm">{lot.medicamentNom || `ID ${lot.idMedicament}`}</td>
                    <td className="px-6 py-4 text-sm font-mono">{lot.numeroLot}</td>
                    <td className="px-6 py-4 text-sm">{lot.fournisseurNom || '-'}</td>
                    <td className="px-6 py-4 text-sm">{new Date(lot.datePeremption).toLocaleDateString()}</td>
                    <td className="px-6 py-4 text-sm">{lot.quantiteRestante}</td>
                    <td className="px-6 py-4 text-sm">
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        lot.statut === StatutLot.Disponible ? 'bg-green-100 text-green-800' :
                        lot.statut === StatutLot.Rupture ? 'bg-red-100 text-red-800' :
                        lot.statut === StatutLot.Perime ? 'bg-gray-100 text-gray-800' :
                        'bg-yellow-100 text-yellow-800'
                      }`}>
                        {lot.statut}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex justify-center gap-2">
                        <button onClick={() => router.push(`/pharmacie/lots/${lot.idLot}`)} className="p-2 bg-gray-100 rounded"><FaEye /></button>
                        <button onClick={() => handleEdit(lot)} className="p-2 bg-blue-100 rounded"><FaEdit /></button>
                        <button onClick={() => handleDelete(lot)} className="p-2 bg-red-100 rounded"><FaTrash /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {pagedData.totalPages > 1 && (
            <Pagination
              pageIndex={pagedData.pageIndex}
              totalPages={pagedData.totalPages}
              onPageChange={(p) => setPagination(prev => ({ ...prev, pageIndex: p }))}
            />
          )}
        </div>
      )}

      <LotFormModal
        isOpen={showModal}
        onClose={handleModalClose}
        onSuccess={fetchData}
        initialData={editingLot}
      />
    </div>
  );
}