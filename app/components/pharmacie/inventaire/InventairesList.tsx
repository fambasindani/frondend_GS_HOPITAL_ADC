'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { toast } from 'react-hot-toast';
import { FaPlus, FaTrash, FaEye, FaCheckCircle, FaFilter } from 'react-icons/fa';
import { useConfirm } from 'react-use-confirming-dialog';
import { inventaireService } from '@/app/services/inventaireService';
import Pagination from '@/app/ui/Pagination';
import Loading from '@/app/ui/Loading';
import type { PagedResult } from '@/app/types/pagination';
import type { Inventaire } from '@/app/types/inventaire';
import InventaireFormModal from './InventaireFormModal';

const statutColors: Record<string, string> = {
  En_cours: 'bg-yellow-100 text-yellow-800',
  Valide: 'bg-green-100 text-green-800',
  Annule: 'bg-red-100 text-red-800',
};

const typeLabels: Record<string, string> = {
  Annuel: 'Annuel',
  Trimestriel: 'Trimestriel',
  Mensuel: 'Mensuel',
  Tournant: 'Tournant',
  Exceptionnel: 'Exceptionnel',
};

export default function InventairesList() {
  const router = useRouter();
  const confirm = useConfirm();
  const [pagedData, setPagedData] = useState<PagedResult<Inventaire>>({
    items: [],
    pageIndex: 1,
    pageSize: 10,
    totalCount: 0,
    totalPages: 0,
  });
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ statut: '', type: '', start: '', end: '' });
  const [showFilters, setShowFilters] = useState(false);
  const [pagination, setPagination] = useState({ pageIndex: 1, pageSize: 10 });
  const [modalOpen, setModalOpen] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const params: any = {
        pageIndex: pagination.pageIndex,
        pageSize: pagination.pageSize,
      };
      if (filters.statut) params.statut = filters.statut;
      if (filters.type) params.type = filters.type;
      if (filters.start) params.start = filters.start;
      if (filters.end) params.end = filters.end;
      const data = await inventaireService.search(params);
      setPagedData(data);
    } catch (error) {
      toast.error('Erreur de chargement');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [pagination, filters]);

  const handleDelete = async (id: number) => {
    const ok = await confirm({ title: 'Supprimer', message: 'Supprimer cet inventaire ?' });
    if (!ok) return;
    await inventaireService.delete(id);
    toast.success('Supprimé');
    fetchData();
  };

  const handleValider = async (id: number) => {
    const ok = await confirm({ title: 'Valider', message: 'Valider cet inventaire ?' });
    if (!ok) return;
    try {
      await inventaireService.valider(id, 1);
      toast.success('Inventaire validé');
      fetchData();
    } catch {
      toast.error('Erreur');
    }
  };

  const clearFilters = () => {
    setFilters({ statut: '', type: '', start: '', end: '' });
    setPagination(prev => ({ ...prev, pageIndex: 1 }));
  };

  if (loading) return <Loading size="lg" text="Chargement des inventaires..." />;

  return (
    <div className="space-y-6 p-6 bg-gray-50 min-h-screen">
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex justify-between items-center flex-wrap gap-4">
          <div>
            <h2 className="text-2xl font-bold">Inventaires de pharmacie</h2>
            <p className="text-sm text-gray-500">{pagedData.totalCount || 0} inventaire(s)</p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 border px-4 py-2 rounded-lg"
            >
              <FaFilter /> Filtres
            </button>
            <button
              onClick={() => setModalOpen(true)}
              className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-500"
            >
              <FaPlus /> Nouvel inventaire
            </button>
          </div>
        </div>

        {showFilters && (
          <div className="mt-5 border-t pt-5 flex flex-wrap items-end gap-3">
            <select
              value={filters.statut}
              onChange={e => setFilters({...filters, statut: e.target.value})}
              className="border p-2 rounded flex-1 min-w-[120px]"
            >
              <option value="">Tous statuts</option>
              <option value="En_cours">En cours</option>
              <option value="Valide">Validé</option>
              <option value="Annule">Annulé</option>
            </select>
            <select
              value={filters.type}
              onChange={e => setFilters({...filters, type: e.target.value})}
              className="border p-2 rounded flex-1 min-w-[120px]"
            >
              <option value="">Tous types</option>
              {Object.keys(typeLabels).map(key => (
                <option key={key} value={key}>{typeLabels[key]}</option>
              ))}
            </select>
            <input
              type="datetime-local"
              value={filters.start}
              onChange={e => setFilters({...filters, start: e.target.value})}
              className="border p-2 rounded w-44"
            />
            <input
              type="datetime-local"
              value={filters.end}
              onChange={e => setFilters({...filters, end: e.target.value})}
              className="border p-2 rounded w-44"
            />
            {(filters.statut || filters.type || filters.start || filters.end) && (
              <button onClick={clearFilters} className="text-sm text-red-600">Effacer</button>
            )}
          </div>
        )}
      </div>

      {pagedData.items.length === 0 ? (
        <div className="bg-white p-12 text-center rounded shadow">
          <h3 className="mt-2 text-lg font-medium">Aucun inventaire</h3>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">ID</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Type</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Réalisateur</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Statut</th>
                  <th className="px-6 py-3 text-center text-xs font-medium uppercase text-gray-500">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 bg-white">
                {pagedData.items.map((inv) => (
                  <tr key={inv.idInventaire} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-sm">{inv.idInventaire}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      {format(new Date(inv.dateInventaire), 'dd/MM/yyyy HH:mm')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">{typeLabels[inv.typeInventaire]}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">{inv.realisateurNom || `ID ${inv.realisePar}`}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${statutColors[inv.statut]}`}>
                        {inv.statut}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <div className="flex justify-center gap-2">
                        <button
                          onClick={() => router.push(`/pharmacie/inventaire/${inv.idInventaire}`)}
                          className="p-2 bg-gray-100 rounded-full hover:bg-gray-200 transition"
                          title="Voir détails"
                        >
                          <FaEye className="text-gray-600" />
                        </button>
                        {inv.statut === 'En_cours' && (
                          <button
                            onClick={() => handleValider(inv.idInventaire)}
                            className="p-2 bg-green-100 rounded-full hover:bg-green-200 transition"
                            title="Valider"
                          >
                            <FaCheckCircle className="text-green-600" />
                          </button>
                        )}
                        <button
                          onClick={() => handleDelete(inv.idInventaire)}
                          className="p-2 bg-red-100 rounded-full hover:bg-red-200 transition"
                          title="Supprimer"
                        >
                          <FaTrash className="text-red-600" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {pagedData.totalPages > 1 && (
            <div className="px-6 py-4 border-t border-gray-200">
              <Pagination
                pageIndex={pagedData.pageIndex}
                totalPages={pagedData.totalPages}
                totalCount={pagedData.totalCount}
                pageSize={pagedData.pageSize}
                onPageChange={(page) => setPagination(prev => ({ ...prev, pageIndex: page }))}
              />
            </div>
          )}
        </div>
      )}

      {modalOpen && (
        <InventaireFormModal
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          onSuccess={() => {
            setModalOpen(false);
            fetchData();
          }}
        />
      )}
    </div>
  );
}