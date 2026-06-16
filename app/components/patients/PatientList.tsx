'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import { FaUserInjured, FaPlus, FaEdit, FaTrash, FaIdCard, FaEnvelope, FaPhone, FaSearch, FaFilter, FaChartBar, FaEye, FaFileMedical } from 'react-icons/fa';
import { useConfirm } from 'react-use-confirming-dialog';
import Pagination from '@/app/ui/Pagination';
import Loading from '@/app/ui/Loading';
import type { PagedResult } from '@/app/types/pagination';
//import type{ GenreLabels } from '@/app/types/medecin';
import { GenreLabels } from '@/app/types/patient';

import type { Genre, Patient } from '@/app/types/patient';
import { patientService } from '@/app/services/patientService';

const PatientList: React.FC = () => {
  const router = useRouter();
  const confirm = useConfirm();

  const [pagedData, setPagedData] = useState<PagedResult<Patient> | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGenre, setSelectedGenre] = useState<number | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [paginationParams, setPaginationParams] = useState({ pageIndex: 1, pageSize: 10 });

  useEffect(() => {
    const fetchPatients = async () => {
      setLoading(true);
      try {
        let data;
        if (selectedGenre !== null) {
          data = await patientService.getByGenre(selectedGenre, paginationParams);
        } else if (searchTerm) {
          data = await patientService.search(searchTerm, paginationParams);
        } else {
          data = await patientService.getAll(paginationParams);
        }
        setPagedData(data);
      } catch (error) {
        toast.error('Erreur lors du chargement des patients');
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchPatients();
  }, [paginationParams.pageIndex, paginationParams.pageSize, selectedGenre, searchTerm]);

  const handleDelete = async (id: number, nom: string, prenom: string) => {
    const ok = await confirm({
      title: 'Confirmation de suppression',
      message: `Supprimer le patient ${nom} ${prenom} ?`,
      confirmText: 'Oui, supprimer',
      cancelText: 'Annuler',
      confirmColor: '#d33',
    });
    if (!ok) return;
    try {
      await patientService.delete(id);
      toast.success('Patient supprimé');
    } catch (error) {
      toast.error('Erreur lors de la suppression');
    }
  };

  const handleEdit = (patient: Patient) => router.push(`/patients/${patient.idPatient}/modifier`);
  const handleViewDetails = (patient: Patient) => router.push(`/patients/${patient.idPatient}/details`);
  const handleDossierMedical = (patient: Patient) => router.push(`/patients/${patient.idPatient}/dossier-medical`);
  const handleStats = () => router.push('/patients/statistiques');
  const handleAdd = () => router.push('/patients/nouveau');
  const handlePageChange = (page: number) => {
    setPaginationParams(prev => ({ ...prev, pageIndex: page }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPaginationParams(prev => ({ ...prev, pageIndex: 1 }));
  };
  const clearFilters = () => {
    setSelectedGenre(null);
    setSearchTerm('');
    setPaginationParams(prev => ({ ...prev, pageIndex: 1 }));
  };

  const getGenreLabel = (genre: Genre): string => GenreLabels[genre];

  if (loading) return <Loading size="lg" text="Chargement des patients..." />;

  return (
    <div className="space-y-6 p-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="rounded-lg bg-white p-6 shadow-sm">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-2xl font-semibold text-gray-800">Gestion des patients</h2>
            <p className="text-sm text-gray-500">
              <FaUserInjured className="inline mr-1" /> {pagedData?.totalCount || 0} patient(s) trouvé(s)
            </p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={handleStats}
              className="flex items-center gap-2 rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              <FaChartBar /> Statistiques
            </button>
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
              <FaPlus /> Nouveau patient
            </button>
          </div>
        </div>

        {/* Filtres */}
        {showFilters && (
          <div className="mt-6 border-t border-gray-200 pt-6">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <form onSubmit={handleSearch} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Rechercher par nom, prénom, numéro sécurité sociale..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                />
                <button type="submit" className="rounded-md bg-indigo-600 px-3 py-2 text-white hover:bg-indigo-500">
                  <FaSearch />
                </button>
              </form>
              <select
                value={selectedGenre ?? ''}
                onChange={(e) => setSelectedGenre(e.target.value ? Number(e.target.value) : null)}
                className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
              >
                <option value="">Tous genres</option>
                <option value={0}>Masculin</option>
                <option value={1}>Féminin</option>
              </select>
            </div>
            {(selectedGenre !== null || searchTerm) && (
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
            <FaUserInjured size={40} />
          </div>
          <h3 className="mt-4 text-lg font-semibold text-gray-800">Aucun patient trouvé</h3>
          <p className="text-gray-500">
            {searchTerm || selectedGenre !== null
              ? 'Aucun résultat pour vos critères'
              : 'Commencez par ajouter un nouveau patient'}
          </p>
          {(searchTerm || selectedGenre !== null) && (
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
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">N° Sécurité Sociale</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Nom & Prénom</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Genre</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Contact</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Date naissance</th>
                  <th className="px-6 py-3 text-center text-xs font-medium uppercase tracking-wider text-gray-500">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 bg-white">
                {pagedData.items.map((patient) => (
                  <tr key={patient.idPatient} className="cursor-pointer transition hover:bg-gray-50">
                    <td className="whitespace-nowrap px-6 py-4">
                      <span className="inline-flex items-center rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-medium text-indigo-800">
                        <FaIdCard className="mr-1" /> {patient.numeroSecuriteSociale}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-gray-900">
                      {patient.nom} {patient.prenom}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-600">
                      {getGenreLabel(patient.genre)}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {patient.email && <div className="flex items-center"><FaEnvelope className="mr-1 h-3 w-3" /> {patient.email}</div>}
                      {patient.telephone && <div className="flex items-center"><FaPhone className="mr-1 h-3 w-3" /> {patient.telephone}</div>}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-600">
                      {new Date(patient.dateNaissance).toLocaleDateString('fr-FR')}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-center">
                      <div className="flex justify-center gap-2">
                        <button
                          onClick={() => handleViewDetails(patient)}
                          className="rounded bg-gray-100 p-1.5 text-gray-600 hover:bg-gray-200"
                          title="Voir détails"
                        >
                          <FaEye />
                        </button>
                        <button
                          onClick={() => handleEdit(patient)}
                          className="rounded bg-blue-100 p-1.5 text-blue-600 hover:bg-blue-200"
                          title="Modifier"
                        >
                          <FaEdit />
                        </button>
                        <button
                          onClick={() => handleDossierMedical(patient)}
                          className="rounded bg-green-100 p-1.5 text-green-600 hover:bg-green-200"
                          title="Dossier médical"
                        >
                          <FaFileMedical />
                        </button>
                        <button
                          onClick={() => handleDelete(patient.idPatient, patient.nom, patient.prenom)}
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

export default PatientList;