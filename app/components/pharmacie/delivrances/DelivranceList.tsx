'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { toast } from 'react-hot-toast';
import { FaPills, FaPlus, FaTrash, FaEye, FaSearch, FaEdit, FaChartBar, FaFilter } from 'react-icons/fa';
import { useConfirm } from 'react-use-confirming-dialog';
import Pagination from '@/app/ui/Pagination';
import Loading from '@/app/ui/Loading';
import { delivranceService } from '@/app/services/delivranceService';
import type { DelivranceResponse } from '@/app/types/delivrance';

const prioriteColors: Record<string, string> = {
  URGENTE: 'bg-red-100 text-red-800',
  NORMALE: 'bg-blue-100 text-blue-800',
  FAIBLE: 'bg-gray-100 text-gray-800',
};

export default function DelivranceList() {
  const router = useRouter();
  const confirm = useConfirm();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [pageIndex, setPageIndex] = useState(1);
  const [pageSize] = useState(10);
  const [showFilters, setShowFilters] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = searchTerm
        ? await delivranceService.search(searchTerm, pageIndex, pageSize)
        : await delivranceService.getAll(pageIndex, pageSize);
      setData(res);
    } catch {
      toast.error('Erreur de chargement');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [pageIndex, searchTerm]);

  const handleDelete = async (id: number) => {
    const ok = await confirm({ title: 'Confirmation', message: 'Supprimer cette délivrance ?' });
    if (ok) {
      await delivranceService.delete(id);
      toast.success('Supprimée');
      fetchData();
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPageIndex(1);
    fetchData();
  };

  const clearFilters = () => {
    setSearchTerm('');
    setPageIndex(1);
  };

  if (loading) return <Loading size="lg" text="Chargement des délivrances..." />;

  return (
    <div className="space-y-6 p-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="rounded-lg bg-white p-6 shadow-sm">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-2xl font-semibold text-gray-800">Délivrances de médicaments</h2>
            <p className="text-sm text-gray-500">
              <FaPills className="mr-1 inline" /> {data?.totalCount || 0} délivrance(s)
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => router.push('/pharmacie/delivrances/statistiques')}
              className="flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              <FaChartBar className="mr-2" /> Statistiques
            </button>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              <FaFilter className="mr-2" /> Filtres
            </button>
            <button
              onClick={() => router.push('/pharmacie/delivrances/nouveau')}
              className="flex items-center rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500"
            >
              <FaPlus className="mr-2" /> Nouvelle délivrance
            </button>
          </div>
        </div>

        {/* Filtres */}
        {showFilters && (
          <div className="mt-6 border-t border-gray-200 pt-6">
            <form onSubmit={handleSearch} className="flex gap-2">
              <input
                type="text"
                placeholder="Rechercher par n° ordonnance, patient ou observations..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
              />
              <button type="submit" className="rounded-md bg-indigo-600 px-3 py-2 text-white hover:bg-indigo-500">
                <FaSearch />
              </button>
            </form>
            {searchTerm && (
              <div className="mt-4 text-right">
                <button onClick={clearFilters} className="text-sm text-red-600 hover:text-red-700">
                  Effacer les filtres
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Tableau */}
      {!data || data.items.length === 0 ? (
        <div className="rounded-lg bg-white p-12 text-center shadow-sm">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-indigo-100 text-indigo-600">
            <FaPills size={40} />
          </div>
          <h3 className="mt-4 text-xl font-semibold text-gray-900">Aucune délivrance trouvée</h3>
          <p className="mt-2 text-gray-500">
            {searchTerm
              ? 'Aucun résultat pour vos critères'
              : 'Commencez par en créer une nouvelle'}
          </p>
          {searchTerm && (
            <button onClick={clearFilters} className="mt-4 rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">
              Effacer les filtres
            </button>
          )}
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg bg-white shadow-sm">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">ID</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">N° Ordonnance</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Patient</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Pharmacien</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Priorité</th>
                <th className="px-6 py-3 text-center text-xs font-medium uppercase tracking-wider text-gray-500">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 bg-white">
              {data.items.map((d: any) => (
                <tr key={d.idDelivrance} className="hover:bg-gray-50 transition-colors">
                  <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-900">{d.idDelivrance}</td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm font-mono">{d.numeroOrdonnance || '-'}</td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm">{d.patientNom}</td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm">{d.pharmacienNom}</td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm">
                    {format(new Date(d.dateDelivrance), 'dd/MM/yyyy HH:mm')}
                  </td>
                  <td className="whitespace-nowrap px-6 py-4">
                    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${prioriteColors[d.niveauPriorite] || 'bg-gray-100 text-gray-800'}`}>
                      {d.niveauPriorite || 'NORMALE'}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-center">
                    <div className="flex justify-center gap-2">
                      <button
                        onClick={() => router.push(`/pharmacie/delivrances/${d.idDelivrance}`)}
                        className="rounded bg-gray-100 p-1.5 text-gray-600 hover:bg-gray-200"
                        title="Voir détails"
                      >
                        <FaEye />
                      </button>
                      <button
                        onClick={() => router.push(`/pharmacie/delivrances/${d.idDelivrance}/modifier`)}
                        className="rounded bg-blue-100 p-1.5 text-blue-600 hover:bg-blue-200"
                        title="Modifier"
                      >
                        <FaEdit />
                      </button>
                      <button
                        onClick={() => handleDelete(d.idDelivrance)}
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
          {data.totalPages > 1 && (
            <div className="border-t border-gray-200 px-6 py-4">
              <Pagination
                pageIndex={data.pageIndex}
                totalPages={data.totalPages}
                totalCount={data.totalCount}
                pageSize={data.pageSize}
                onPageChange={setPageIndex}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}