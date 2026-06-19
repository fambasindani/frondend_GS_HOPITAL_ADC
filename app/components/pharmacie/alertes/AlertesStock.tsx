// app/pharmacie/alertes/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { format } from 'date-fns';
import { toast } from 'react-hot-toast';
import { FaBell, FaFilter, FaSearch, FaCheckCircle, FaTrash, FaSync } from 'react-icons/fa';
import { useConfirm } from 'react-use-confirming-dialog';
import { alerteStockService } from '@/app/services/alerteStockService';
import Pagination from '@/app/ui/Pagination';
import Loading from '@/app/ui/Loading';
import type { PagedResult } from '@/app/types/pagination';
import type { AlerteStock } from '@/app/types/alerte';

const typeLabels: Record<string, string> = {
  STOCK_FAIBLE: 'Stock faible',
  STOCK_CRITIQUE: 'Stock critique',
  PEREMPTION_PROCHAINE: 'Péremption prochaine',
  PEREMPTION_DEPASSEE: 'Péremption dépassée',
};

export default function AlertesStock() {
  const confirm = useConfirm();
  const [pagedData, setPagedData] = useState<PagedResult<AlerteStock>>({
    items: [],
    pageIndex: 1,
    pageSize: 10,
    totalCount: 0,
    totalPages: 0,
  });
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    type: '',
    traitee: '',
    idMedicament: '',
    start: '',
    end: '',
  });
  const [showFilters, setShowFilters] = useState(false);
  const [pagination, setPagination] = useState({ pageIndex: 1, pageSize: 10 });

  const fetchData = async () => {
    setLoading(true);
    try {
      const params: any = {
        pageIndex: pagination.pageIndex,
        pageSize: pagination.pageSize,
      };
      if (filters.type) params.type = filters.type;
      if (filters.traitee !== '') params.traitee = filters.traitee === 'true';
      if (filters.idMedicament) params.idMedicament = parseInt(filters.idMedicament, 10);
      if (filters.start) params.start = filters.start;
      if (filters.end) params.end = filters.end;
      const data = await alerteStockService.search(params);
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

  const handleMarquerTraitee = async (alerte: AlerteStock) => {
    const ok = await confirm({
      title: 'Marquer comme traitée',
      message: `Confirmer le traitement de l'alerte pour ${alerte.medicamentNom} ?`,
    });
    if (!ok) return;
    try {
      await alerteStockService.traiter(alerte.idAlerte, {
        actionEntreprise: 'Traitée via interface',
        traiteePar: 1,
      });
      toast.success('Alerte marquée comme traitée');
      fetchData();
    } catch {
      toast.error('Erreur lors du traitement');
    }
  };

  const handleDelete = async (id: number) => {
    const ok = await confirm({ title: 'Supprimer', message: 'Supprimer cette alerte ?' });
    if (!ok) return;
    try {
      await alerteStockService.delete(id);
      toast.success('Supprimée');
      fetchData();
    } catch {
      toast.error('Erreur lors de la suppression');
    }
  };

  const handleVerifier = async () => {
    try {
      await alerteStockService.verifier();
      toast.success('Vérification lancée');
      fetchData();
    } catch {
      toast.error('Erreur lors de la vérification');
    }
  };

  const clearFilters = () => {
    setFilters({ type: '', traitee: '', idMedicament: '', start: '', end: '' });
    setPagination(prev => ({ ...prev, pageIndex: 1 }));
  };

  if (loading) return <Loading size="lg" text="Chargement des alertes..." />;

  return (
    <div className="space-y-6 p-6 bg-gray-50 min-h-screen">
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex justify-between items-center flex-wrap gap-4">
          <div>
            <h2 className="text-2xl font-bold">Alertes de stock</h2>
            <p className="text-sm text-gray-500">{pagedData.totalCount || 0} alerte(s)</p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={handleVerifier}
              className="flex items-center gap-2 border px-4 py-2 rounded-lg hover:bg-gray-50"
            >
              <FaSync /> Vérifier
            </button>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 border px-4 py-2 rounded-lg"
            >
              <FaFilter /> Filtres
            </button>
          </div>
        </div>

        {showFilters && (
          <div className="mt-5 border-t pt-5">
            <div className="flex flex-wrap items-end gap-3">
              <select
                value={filters.type}
                onChange={e => setFilters({ ...filters, type: e.target.value })}
                className="border p-2 rounded flex-1 min-w-[120px]"
              >
                <option value="">Tous types</option>
                <option value="STOCK_FAIBLE">Stock faible</option>
                <option value="STOCK_CRITIQUE">Stock critique</option>
                <option value="PEREMPTION_PROCHAINE">Péremption prochaine</option>
                <option value="PEREMPTION_DEPASSEE">Péremption dépassée</option>
              </select>

              <select
                value={filters.traitee}
                onChange={e => setFilters({ ...filters, traitee: e.target.value })}
                className="border p-2 rounded flex-1 min-w-[120px]"
              >
                <option value="">Tous statuts</option>
                <option value="false">Non traitée</option>
                <option value="true">Traitée</option>
              </select>

              <input
                type="number"
                placeholder="ID Médicament"
                value={filters.idMedicament}
                onChange={e => setFilters({ ...filters, idMedicament: e.target.value })}
                className="border p-2 rounded w-36"
              />

              <input
                type="datetime-local"
                value={filters.start}
                onChange={e => setFilters({ ...filters, start: e.target.value })}
                className="border p-2 rounded w-44"
                placeholder="Début"
              />

              <input
                type="datetime-local"
                value={filters.end}
                onChange={e => setFilters({ ...filters, end: e.target.value })}
                className="border p-2 rounded w-44"
                placeholder="Fin"
              />

              {(filters.type || filters.traitee || filters.idMedicament || filters.start || filters.end) && (
                <button
                  onClick={clearFilters}
                  className="text-sm text-red-600 hover:text-red-800 whitespace-nowrap"
                >
                  Effacer les filtres
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {pagedData.items.length === 0 ? (
        <div className="bg-white p-12 text-center rounded shadow">
          <FaBell className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-lg font-medium">Aucune alerte</h3>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Médicament</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Type</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Seuil</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Date alerte</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Statut</th>
                  <th className="px-6 py-3 text-center text-xs font-medium uppercase text-gray-500">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 bg-white">
                {pagedData.items.map((a) => (
                  <tr key={a.idAlerte} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-sm">{a.medicamentNom}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">{typeLabels[a.typeAlerte]}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      {a.seuilActuel !== null ? `${a.seuilActuel} / ${a.seuilMinimum}` : '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      {format(new Date(a.dateAlerte), 'dd/MM/yyyy HH:mm')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${
                          a.traitee
                            ? 'bg-green-100 text-green-800'
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {a.traitee ? 'Traitée' : 'Non traitée'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <div className="flex justify-center gap-2">
                        {!a.traitee && (
                          <button
                            onClick={() => handleMarquerTraitee(a)}
                            className="p-2 bg-green-100 rounded-full hover:bg-green-200 transition"
                            title="Marquer traitée"
                          >
                            <FaCheckCircle className="text-green-600" />
                          </button>
                        )}
                        <button
                          onClick={() => handleDelete(a.idAlerte)}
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
    </div>
  );
}