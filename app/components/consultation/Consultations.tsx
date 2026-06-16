// app/components/consultation/ConsultationList.tsx
'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import { FaStethoscope, FaPlus, FaEdit, FaTrash, FaEye, FaSearch, FaUserMd, FaUser } from 'react-icons/fa';
import { useConfirm } from 'react-use-confirming-dialog';
import Pagination from '@/app/ui/Pagination';
import Loading from '@/app/ui/Loading';
import type { PagedResult } from '@/app/types/pagination';
import type { Consultation } from '@/app/types/consultation';
import { consultationService } from '@/app/services/consultationService';

const ConsultationList: React.FC = () => {
  const router = useRouter();
  const confirm = useConfirm();

  const [pagedData, setPagedData] = useState<PagedResult<Consultation> | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [paginationParams, setPaginationParams] = useState({ pageIndex: 1, pageSize: 10 });

    const fetchConsultations = async () => {
      setLoading(true);
      try {
        let data: PagedResult<Consultation>;
        if (searchTerm.trim()) {
          // Recherche simple : récupère toutes les consultations (max 100) et filtre côté client
          const all = await consultationService.getAll(1, 100);
          const filteredItems = all.items.filter(
            (c) =>
              c.patientNom.toLowerCase().includes(searchTerm.toLowerCase()) ||
              c.patientPrenom.toLowerCase().includes(searchTerm.toLowerCase()) ||
              c.medecinNom.toLowerCase().includes(searchTerm.toLowerCase())
          );
          data = {
            ...all,
            items: filteredItems,
            totalCount: filteredItems.length,
            totalPages: Math.ceil(filteredItems.length / paginationParams.pageSize),
          };
        } else {
          data = await consultationService.getAll(paginationParams.pageIndex, paginationParams.pageSize);
        }
        setPagedData(data);
      } catch (error) {
        console.error(error);
        toast.error('Erreur lors du chargement des consultations');
        setPagedData(null);
      } finally {
        setLoading(false);
      }
    };

  // Chargement des consultations
  useEffect(() => {
       const fetchData = async () => {
      await fetchConsultations();
    };
    fetchData();
  
    // fetchConsultations();
  }, [paginationParams.pageIndex, paginationParams.pageSize, searchTerm]);

  // Suppression d'une consultation
  const handleDelete = async (id: number) => {
/*     const ok = await confirm({
      title: 'Supprimer la consultation',
      message: 'Cette action est irréversible.',
      confirmText: 'Oui',
      cancelText: 'Non',
    }); */

     const ok = await confirm({
      title: 'Confirmation de suppression',
      message: `Êtes-vous sûr de vouloir supprimer cette consultation.`,
      confirmText: 'Oui, supprimer',
      cancelText: 'Annuler',
      confirmColor: '#d33',
    });






    if (!ok) return;
    try {
      await consultationService.delete(id);
      toast.success('Consultation supprimée');
      // Recharger la première page
      await fetchConsultations();
      setPaginationParams((prev) => ({ ...prev, pageIndex: 1 }));
    } catch (error) {
      toast.error('Erreur lors de la suppression');
    }
  };

  const handlePageChange = (page: number) => {
    setPaginationParams((prev) => ({ ...prev, pageIndex: page }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // États de chargement et d'erreur
  if (loading) return <Loading size="lg" text="Chargement des consultations..." />;
  if (!pagedData) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="text-center text-red-600">Impossible de charger les consultations. Veuillez réessayer.</div>
      </div>
    );
  }

  const hasNoItems = pagedData.items.length === 0;

  return (
    <div className="min-h-screen space-y-6 bg-gray-50 p-6">
      {/* En-tête et barre de recherche */}
      <div className="rounded-lg bg-white p-6 shadow-sm">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-2xl font-semibold text-gray-800">Consultations</h2>
            <p className="text-sm text-gray-500">
              <FaStethoscope className="mr-1 inline" /> {pagedData.totalCount} consultation(s)
            </p>
          </div>
          <div className="flex gap-3">
            <div className="relative">
              <input
                type="text"
                placeholder="Rechercher patient / médecin..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-64 rounded-md border border-gray-300 py-2 pl-10 pr-4 text-sm focus:border-indigo-500 focus:ring-indigo-500"
              />
              <FaSearch className="absolute left-3 top-3 text-gray-400" />
            </div>
            <button
              onClick={() => router.push('/consultations/nouveau')}
              className="flex items-center gap-2 rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500"
            >
              <FaPlus /> Nouvelle consultation
            </button>
          </div>
        </div>
      </div>

      {/* Contenu principal */}
      {hasNoItems ? (
        <div className="rounded-lg bg-white p-12 text-center shadow-sm">
          <FaStethoscope className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-lg font-medium text-gray-900">Aucune consultation trouvée</h3>
          <p className="mt-1 text-sm text-gray-500">
            {searchTerm
              ? 'Aucun résultat ne correspond à votre recherche.'
              : 'Commencez par créer une nouvelle consultation.'}
          </p>
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="mt-4 inline-flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Effacer la recherche
            </button>
          )}
        </div>
      ) : (
        <>
          {/* Tableau des consultations */}
          <div className="overflow-hidden rounded-lg bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                      Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                      Patient
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                      Médecin
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                      Motif
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                      Diagnostic
                    </th>
                    <th className="px-6 py-3 text-center text-xs font-medium uppercase tracking-wider text-gray-500">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 bg-white">
                  {pagedData.items.map((cons) => (
                    <tr key={cons.idConsultation} className="hover:bg-gray-50">
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-900">
                        {new Date(cons.dateConsultation).toLocaleString()}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-900">
                        <div className="flex items-center gap-2">
                          <FaUser className="text-gray-400" />
                          {cons.patientNom} {cons.patientPrenom}
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-900">
                        <div className="flex items-center gap-2">
                          <FaUserMd className="text-gray-400" />
                          {cons.medecinNom} {cons.medecinPrenom}
                        </div>
                      </td>
                      <td className="max-w-xs truncate px-6 py-4 text-sm text-gray-600">
                        {cons.motifConsultation}
                      </td>
                      <td className="max-w-xs truncate px-6 py-4 text-sm text-gray-600">
                        {cons.diagnostic || '-'}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-center">
                        <div className="flex justify-center gap-2">
                          <button
                            onClick={() => router.push(`/consultations/${cons.idConsultation}/details`)}
                            className="rounded bg-gray-100 p-1.5 text-gray-600 hover:bg-gray-200"
                            title="Détails"
                          >
                            <FaEye />
                          </button>
                          <button
                            onClick={() => router.push(`/consultations/${cons.idConsultation}/modifier`)}
                            className="rounded bg-blue-100 p-1.5 text-blue-600 hover:bg-blue-200"
                            title="Modifier"
                          >
                            <FaEdit />
                          </button>
                          <button
                            onClick={() => handleDelete(cons.idConsultation)}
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
          </div>

          {/* Pagination */}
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

export default ConsultationList;