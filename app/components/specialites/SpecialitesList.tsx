// app/specialites/page.tsx (ou components/specialites/SpecialitesList.tsx)
'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import { FaEdit, FaTrash, FaPlus, FaTag, FaUserTie, FaPhone, FaEnvelope, FaCheckCircle, FaTimesCircle, FaEye, FaChartBar, FaArrowLeft } from 'react-icons/fa';
import { useConfirm } from 'react-use-confirming-dialog';
import { specialiteService } from '@/app/services/specialiteService';
import { extractErrorMessage } from '@/app/utils/extractErrorMessage';
import { PagedResult } from '@/app/types/pagination';
import Pagination from '@/app/ui/Pagination';
import Modal from '@/app/ui/Modal';
import Loading from '@/app/ui/Loading'; // Import du composant Loading
import SpecialiteForm from './SpecialiteForm';
import SpecialitesFilters from './SpecialitesFilters';
import StatsDashboard from './StatsDashboard';
import { Specialite, SpecialiteCreate } from '@/app/types/specialite';

const SpecialitesList: React.FC = () => {
  const router = useRouter();
  const confirm = useConfirm();

  const [pagedData, setPagedData] = useState<PagedResult<Specialite> | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [editingSpecialite, setEditingSpecialite] = useState<Specialite | null>(null);
  const [loading, setLoading] = useState(true);
  const [showStats, setShowStats] = useState(false);
  const [currentFilter, setCurrentFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [paginationParams, setPaginationParams] = useState({ pageIndex: 1, pageSize: 10 });

  // Chargement des données (déplacé dans useEffect)
  useEffect(() => {
    const fetchSpecialites = async () => {
      setLoading(true);
      try {
        let data: PagedResult<Specialite>;
        if (searchTerm) {
          data = await specialiteService.search(searchTerm, paginationParams);
        } else {
          switch (currentFilter) {
            case 'actives':
              data = await specialiteService.getActives(paginationParams);
              break;
            case 'inactives':
              data = await specialiteService.getAll(paginationParams);
              data.items = data.items.filter((s) => !s.actif);
              data.totalCount = data.items.length;
              data.totalPages = Math.ceil(data.totalCount / paginationParams.pageSize);
              break;
            case 'avec-medecins':
              data = await specialiteService.getAvecMedecins(paginationParams);
              break;
            case 'sans-medecins':
              data = await specialiteService.getSansMedecins(paginationParams);
              break;
            default:
              data = await specialiteService.getAll(paginationParams);
          }
        }
        setPagedData(data);
      } catch (error) {
        toast.error('Erreur lors du chargement des spécialités');
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchSpecialites();
  }, [paginationParams.pageIndex, paginationParams.pageSize, currentFilter, searchTerm]);

  const handleDelete = async (id: number, nom: string) => {
    const ok = await confirm({
      title: 'Confirmation de suppression',
      message: `Supprimer la spécialité "${nom}" ? Cette action est irréversible.`,
      confirmText: 'Oui, supprimer',
      cancelText: 'Annuler',
      confirmColor: '#d33',
    });
    if (!ok) return;
    try {
      await specialiteService.delete(id);
      toast.success('Spécialité supprimée');
      // Recharger après suppression
      // Le useEffect se déclenchera automatiquement grâce aux dépendances, pas besoin d'appel manuel
    } catch (error) {
      toast.error(extractErrorMessage(error));
    }
  };

  const handleEdit = (spec: Specialite) => {
    setEditingSpecialite(spec);
    setShowModal(true);
  };

  const handleAdd = () => {
    setEditingSpecialite(null);
    setShowModal(true);
  };

  const handleSave = async (data: SpecialiteCreate | Specialite) => {
    if (editingSpecialite) {
      await specialiteService.update(editingSpecialite.idSpecialite, data);
      toast.success('Spécialité mise à jour');
    } else {
      await specialiteService.create(data as SpecialiteCreate);
      toast.success('Spécialité ajoutée');
    }
    // Recharger après modification (le useEffect se déclenchera)
    setShowModal(false);
  };

  const handlePageChange = (page: number) => {
    setPaginationParams((prev) => ({ ...prev, pageIndex: page }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (showStats) {
    return (
      <div className="p-6">
        <div className="mb-4 flex items-center gap-3">
          <button
            onClick={() => setShowStats(false)}
            className="flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            <FaArrowLeft /> Retour
          </button>
          <h2 className="text-xl font-bold text-gray-800">Statistiques des spécialités</h2>
        </div>
        <StatsDashboard />
      </div>
    );
  }

  return (
    <div className="space-y-6 bg-gray-50 p-6 min-h-screen">
      {/* Header */}
      <div className="rounded-lg bg-white p-6 shadow-sm">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-2xl font-semibold text-gray-800">Gestion des spécialités</h2>
            <p className="text-sm text-gray-500">
              <FaTag className="inline mr-1" /> {pagedData?.totalCount || 0} spécialité(s) trouvée(s)
            </p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => setShowStats(true)}
              className="flex items-center gap-2 rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              <FaChartBar /> Statistiques
            </button>
            <button
              onClick={handleAdd}
              className="flex items-center gap-2 rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500"
            >
              <FaPlus /> Nouvelle spécialité
            </button>
          </div>
        </div>
      </div>

      {/* Filters */}
      <SpecialitesFilters
        onSearch={setSearchTerm}
        onFilterChange={setCurrentFilter}
        onSortChange={() => {}}
        totalCount={pagedData?.totalCount || 0}
        activeFilter={currentFilter}
      />

      {/* Loading & Empty state */}
      {loading ? (
        <Loading size="lg" text="Chargement des spécialités..." />
      ) : !pagedData?.items.length ? (
        <div className="rounded-lg bg-white p-12 text-center shadow-sm">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-indigo-100 text-indigo-600">
            <FaTag size={40} />
          </div>
          <h3 className="mt-4 text-lg font-semibold text-gray-800">Aucune spécialité trouvée</h3>
          <p className="text-gray-500">
            {searchTerm ? 'Aucun résultat pour votre recherche' : 'Commencez par ajouter une spécialité'}
          </p>
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="mt-4 rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700"
            >
              Effacer la recherche
            </button>
          )}
        </div>
      ) : (
        <>
          {/* Table */}
          <div className="overflow-hidden rounded-lg bg-white shadow-sm">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    <FaTag className="inline mr-1" /> Nom
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    <FaUserTie className="inline mr-1" /> Chef
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    <FaPhone className="inline mr-1" /> Téléphone
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    <FaEnvelope className="inline mr-1" /> Email
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Statut</th>
                  <th className="px-6 py-3 text-center text-xs font-medium uppercase tracking-wider text-gray-500">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 bg-white">
                {pagedData.items.map((spec) => (
                  <tr key={spec.idSpecialite} className="cursor-pointer transition hover:bg-gray-50">
                    <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-gray-900">
                      {spec.nomSpecialite}
                      {spec.description && (
                        <div className="text-xs text-gray-500">{spec.description.slice(0, 50)}…</div>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-600">{spec.chefService || '-'}</td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-600">{spec.telephoneService || '-'}</td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-600">{spec.emailService || '-'}</td>
                    <td className="whitespace-nowrap px-6 py-4">
                      {spec.actif ? (
                        <span className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800">
                          <FaCheckCircle className="mr-1" /> Actif
                        </span>
                      ) : (
                        <span className="inline-flex items-center rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-600">
                          <FaTimesCircle className="mr-1" /> Inactif
                        </span>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-center">
                      <div className="flex justify-center gap-2">
                        <button
                          onClick={() => toast.success(`Détails de ${spec.nomSpecialite} à venir`)}
                          className="rounded bg-gray-100 p-1.5 text-gray-600 hover:bg-gray-200"
                          title="Voir détails"
                        >
                          <FaEye />
                        </button>
                        <button
                          onClick={() => handleEdit(spec)}
                          className="rounded bg-blue-100 p-1.5 text-blue-600 hover:bg-blue-200"
                          title="Modifier"
                        >
                          <FaEdit />
                        </button>
                        <button
                          onClick={() => handleDelete(spec.idSpecialite, spec.nomSpecialite)}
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

      {/* Modal réutilisable */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={editingSpecialite ? 'Modifier la spécialité' : 'Ajouter une spécialité'}
        size="lg"
      >
        <SpecialiteForm
          initialValues={editingSpecialite}
          onSubmit={handleSave}
          onCancel={() => setShowModal(false)}
        />
      </Modal>
    </div>
  );
};

export default SpecialitesList;