'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import { FaBed, FaPlus, FaEdit, FaTrash, FaEye, FaFilter, FaDoorOpen, FaBuilding } from 'react-icons/fa';
import { useConfirm } from 'react-use-confirming-dialog';
import Pagination from '@/app/ui/Pagination';
import Loading from '@/app/ui/Loading';
import type { PagedResult } from '@/app/types/pagination';
import { chambreService } from '@/app/services/chambreService';
import { Chambre, StatutChambre, TypeChambre } from '@/app/types/chambre';

const statutColors: Record<StatutChambre, string> = {
  [StatutChambre.Disponible]: 'bg-green-100 text-green-800',
  [StatutChambre.Occupee]: 'bg-red-100 text-red-800',
  [StatutChambre.En_nettoyage]: 'bg-yellow-100 text-yellow-800',
  [StatutChambre.Hors_service]: 'bg-gray-100 text-gray-800',
  [StatutChambre.Reservee]: 'bg-blue-100 text-blue-800',
};

const statutLabels: Record<StatutChambre, string> = {
  [StatutChambre.Disponible]: 'Disponible',
  [StatutChambre.Occupee]: 'Occupée',
  [StatutChambre.En_nettoyage]: 'En nettoyage',
  [StatutChambre.Hors_service]: 'Hors service',
  [StatutChambre.Reservee]: 'Réservée',
};

const typeLabels: Record<TypeChambre, string> = {
  [TypeChambre.Individuelle]: 'Individuelle',
  [TypeChambre.Double]: 'Double',
  [TypeChambre.Triple]: 'Triple',
  [TypeChambre.Suite]: 'Suite',
  [TypeChambre.Soins_intensifs]: 'Soins intensifs',
};

const ChambreList: React.FC = () => {
  const router = useRouter();
  const confirm = useConfirm();

  const [pagedData, setPagedData] = useState<PagedResult<Chambre> | null>(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ statut: '', type: '', etage: '' });
  const [showFilters, setShowFilters] = useState(false);
  const [paginationParams, setPaginationParams] = useState({ pageIndex: 1, pageSize: 10 });

  useEffect(() => {
    const fetchChambres = async () => {
      setLoading(true);
      try {
        let data;
        const hasFilters = filters.statut || filters.type || filters.etage;
        if (hasFilters) {
          data = await chambreService.search(
            {
              statut: filters.statut as StatutChambre || undefined,
              type: filters.type as TypeChambre || undefined,
              etage: filters.etage ? parseInt(filters.etage) : undefined,
            },
            paginationParams.pageIndex,
            paginationParams.pageSize
          );
        } else {
          data = await chambreService.getAll(paginationParams.pageIndex, paginationParams.pageSize);
        }
        setPagedData(data);
      } catch (error) {
        toast.error('Erreur lors du chargement des chambres');
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchChambres();
  }, [paginationParams.pageIndex, paginationParams.pageSize, filters.statut, filters.type, filters.etage]);

  const handleDelete = async (id: number, numero: string) => {
    const ok = await confirm({
      title: 'Confirmation de suppression',
      message: `Supprimer la chambre ${numero} ?`,
      confirmText: 'Oui, supprimer',
      cancelText: 'Annuler',
      confirmColor: '#d33',
    });
    if (!ok) return;
    try {
      await chambreService.delete(id);
      toast.success('Chambre supprimée');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Erreur lors de la suppression');
    }
  };

  const handleEdit = (chambre: Chambre) => router.push(`/hospitalisations/chambres/${chambre.idChambre}/modifier`);
  const handleViewDetails = (chambre: Chambre) => router.push(`/hospitalisations/chambres/${chambre.idChambre}/details`);
  const handleAdd = () => router.push('/hospitalisations/chambres/nouveau');
  const handlePageChange = (page: number) => {
    setPaginationParams(prev => ({ ...prev, pageIndex: page }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFilterChange = (e: React.ChangeEvent<HTMLSelectElement | HTMLInputElement>) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
    setPaginationParams(prev => ({ ...prev, pageIndex: 1 }));
  };

  const clearFilters = () => {
    setFilters({ statut: '', type: '', etage: '' });
    setPaginationParams(prev => ({ ...prev, pageIndex: 1 }));
  };

  if (loading) return <Loading size="lg" text="Chargement des chambres..." />;

  return (
    <div className="space-y-6 p-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="rounded-lg bg-white p-6 shadow-sm">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-2xl font-semibold text-gray-800">Gestion des chambres</h2>
            <p className="text-sm text-gray-500">
              <FaBed className="inline mr-1" /> {pagedData?.totalCount || 0} chambre(s) trouvée(s)
            </p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              <FaFilter /> Filtres
            </button>
            <button
              onClick={handleAdd}
              className="flex items-center gap-2 rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500"
            >
              <FaPlus /> Nouvelle chambre
            </button>
          </div>
        </div>

        {/* Filtres */}
        {showFilters && (
          <div className="mt-6 border-t border-gray-200 pt-6">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <select
                name="statut"
                value={filters.statut}
                onChange={handleFilterChange}
                className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm py-2"
              >
                <option value="">Tous statuts</option>
                {Object.entries(statutLabels).map(([key, label]) => (
                  <option key={key} value={key}>{label}</option>
                ))}
              </select>
              <select
                name="type"
                value={filters.type}
                onChange={handleFilterChange}
                className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm py-2"
              >
                <option value="">Tous types</option>
                {Object.entries(typeLabels).map(([key, label]) => (
                  <option key={key} value={key}>{label}</option>
                ))}
              </select>
              <input
                type="number"
                name="etage"
                placeholder="Étage"
                value={filters.etage}
                onChange={handleFilterChange}
                className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm py-2"
              />
            </div>
            {(filters.statut || filters.type || filters.etage) && (
              <div className="mt-4 text-right">
                <button onClick={clearFilters} className="text-sm text-red-600 hover:text-red-700">
                  Effacer les filtres
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Table */}
      {pagedData?.items.length === 0 ? (
        <div className="rounded-lg bg-white p-12 text-center shadow-sm">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-indigo-100 text-indigo-600">
            <FaBed size={40} />
          </div>
          <h3 className="mt-4 text-lg font-semibold text-gray-800">Aucune chambre trouvée</h3>
          <p className="text-gray-500">
            {filters.statut || filters.type || filters.etage
              ? 'Aucun résultat pour vos critères'
              : 'Commencez par ajouter une nouvelle chambre'}
          </p>
          {(filters.statut || filters.type || filters.etage) && (
            <button onClick={clearFilters} className="mt-4 rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700">
              Effacer les filtres
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="overflow-hidden rounded-lg bg-white shadow-sm">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">N° Chambre</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Type</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Étage / Bâtiment</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Statut</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Prix / jour</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Spécialité</th>
                  <th className="px-6 py-3 text-center text-xs font-medium uppercase tracking-wider text-gray-500">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 bg-white">
                {pagedData.items.map((chambre) => (
                  <tr key={chambre.idChambre} className="hover:bg-gray-50">
                    <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-gray-900">
                      <FaDoorOpen className="inline mr-1 text-gray-400" /> {chambre.numeroChambre}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-600">
                      {typeLabels[chambre.typeChambre]}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-600">
                      <FaBuilding className="inline mr-1" /> Étage {chambre.etage ?? '-'} - {chambre.batiment ?? '-'}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <span className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${statutColors[chambre.statut]}`}>
                        {statutLabels[chambre.statut]}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-600">
                      {chambre.prixJour ? `$${chambre.prixJour}` : '-'}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-600">
                      {chambre.nomSpecialite || '-'}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-center">
                      <div className="flex justify-center gap-2">
                        <button
                          onClick={() => handleViewDetails(chambre)}
                          className="rounded bg-gray-100 p-1.5 text-gray-600 hover:bg-gray-200"
                          title="Voir détails"
                        >
                          <FaEye />
                        </button>
                        <button
                          onClick={() => handleEdit(chambre)}
                          className="rounded bg-blue-100 p-1.5 text-blue-600 hover:bg-blue-200"
                          title="Modifier"
                        >
                          <FaEdit />
                        </button>
                        <button
                          onClick={() => handleDelete(chambre.idChambre, chambre.numeroChambre)}
                          className="rounded bg-red-100 p-1.5 text-red-600 hover:bg-red-200"
                          title="Supprimer"
                        >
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
            <Pagination
              pageIndex={pagedData.pageIndex}
              totalPages={pagedData.totalPages}
              totalCount={pagedData.totalCount}
              pageSize={pagedData.pageSize}
              onPageChange={handlePageChange}
            />
          )}
        </>
      )}
    </div>
  );
};

export default ChambreList;