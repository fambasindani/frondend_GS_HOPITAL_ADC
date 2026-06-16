// components/medecins/MedecinsList.tsx
'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import { FaUserMd, FaPlus, FaEdit, FaTrash, FaIdCard, FaEnvelope, FaPhone, FaBuilding, FaGraduationCap, FaCheckCircle, FaTimesCircle, FaClock, FaSearch, FaFilter, FaChartBar, FaEye } from 'react-icons/fa';
import { useConfirm } from 'react-use-confirming-dialog';
import axios from 'axios';
import { medecinService } from '@/app/services/medecinService';
import { specialiteService } from '@/app/services/specialiteService';
import type { Specialite } from '@/app/types/specialite';
import type { Medecin } from '@/app/types/medecin';
import type { PagedResult } from '@/app/types/pagination';
import Pagination from '@/app/ui/Pagination';
import Loading from '@/app/ui/Loading'; // Import du composant Loading

const API_URL = process.env.NEXT_PUBLIC_API_URL;
const BASE_URL = API_URL?.replace('/api', '') || 'http://localhost:7034';

const MedecinsList: React.FC = () => {
  const router = useRouter();
  const confirm = useConfirm();

  const [pagedData, setPagedData] = useState<PagedResult<Medecin> | null>(null);
  const [specialites, setSpecialites] = useState<Specialite[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSpecialite, setSelectedSpecialite] = useState<number | null>(null);
  const [selectedDisponibilite, setSelectedDisponibilite] = useState<number | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [imageErrors, setImageErrors] = useState<Set<number>>(new Set());
  const [paginationParams, setPaginationParams] = useState({ pageIndex: 1, pageSize: 10 });

  // ========== FONCTIONS DÉFINIES AVANT LE useEffect ==========
  const getImageUrl = (medecin: Medecin) => {
    if (!medecin.photo) return null;
    if (medecin.photo.startsWith('blob:')) return medecin.photo;
    if (medecin.photo.startsWith('/uploads')) return `${BASE_URL}${medecin.photo}`;
    if (medecin.photo.startsWith('http')) return medecin.photo;
    return medecin.photo;
  };

  const getSpecialiteName = (medecin: Medecin): string | null => {
    if (!medecin.idSpecialite) return null;
    const specialite = specialites.find(s => s.idSpecialite === medecin.idSpecialite);
    return specialite?.nomSpecialite || null;
  };

  const loadMedecins = async () => {
    setLoading(true);
    setImageErrors(new Set());
    try {
      let data: PagedResult<Medecin>;
      if (selectedSpecialite) {
        data = await medecinService.getBySpecialite(selectedSpecialite, paginationParams);
      } else if (selectedDisponibilite !== null) {
        data = await medecinService.getDisponibles(paginationParams);
        if (selectedDisponibilite !== 0) {
          data.items = data.items.filter(m => m.disponibilite === selectedDisponibilite);
          data.totalCount = data.items.length;
          data.totalPages = Math.ceil(data.totalCount / paginationParams.pageSize);
        }
      } else if (searchTerm) {
        data = await medecinService.search(searchTerm, paginationParams);
      } else {
        data = await medecinService.getAll(paginationParams);
      }
      setPagedData(data);
    } catch (error) {
      toast.error('Erreur lors du chargement des médecins');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const loadSpecialites = async () => {
    try {
      const data = await specialiteService.getAll({ pageSize: 100 });
      setSpecialites(data.items);
    } catch (error) {
      console.error('Erreur chargement spécialités:', error);
    }
  };

  // ========== useEffect APRÈS les définitions ==========
  useEffect(() => {
    const fetchData = async () => {
      await loadMedecins();
      await loadSpecialites();
    };
    fetchData();
  }, [paginationParams.pageIndex, paginationParams.pageSize, selectedSpecialite, selectedDisponibilite]);

  // ========== Gestionnaires d'événements ==========
  const handleImageError = (id: number) => {
    setImageErrors(prev => new Set(prev).add(id));
  };

  const handleDelete = async (id: number, nom: string, prenom: string) => {
    const confirmed = await confirm({
      title: 'Confirmation de suppression',
      message: `Êtes-vous sûr de vouloir supprimer le Dr. ${nom} ${prenom} ? Cette action est irréversible.`,
      confirmText: 'Oui, supprimer',
      cancelText: 'Annuler',
      confirmColor: '#d33',
    });
    if (!confirmed) return;
    try {
      await medecinService.delete(id);
      toast.success('Médecin supprimé avec succès');
      loadMedecins();
    } catch (error: unknown) {
      let message = 'Impossible de supprimer le médecin';
      if (axios.isAxiosError<{ message?: string }>(error)) {
        message = error.response?.data?.message ?? message;
      }
      toast.error(message);
    }
  };

  const handleEdit = (medecin: Medecin) => router.push(`/medecins/${medecin.idMedecin}/modifier`);
  const handleViewDetails = (medecin: Medecin) => router.push(`/medecins/${medecin.idMedecin}/details`);
  const handleStats = () => router.push('/medecins/statistiques');
  const handleAdd = () => router.push('/medecins/nouveau');
  const handlePageChange = (page: number) => {
    setPaginationParams(prev => ({ ...prev, pageIndex: page }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPaginationParams(prev => ({ ...prev, pageIndex: 1 }));
    loadMedecins();
  };
  const clearFilters = () => {
    setSelectedSpecialite(null);
    setSelectedDisponibilite(null);
    setSearchTerm('');
    setPaginationParams(prev => ({ ...prev, pageIndex: 1 }));
  };

  const getDisponibiliteBadge = (disponibilite?: number | null) => {
    const colors = ['success', 'warning', 'danger', 'info'];
    const labels = ['Disponible', 'En congé', 'Absent', 'En formation'];
    const icons = [FaCheckCircle, FaClock, FaTimesCircle, FaGraduationCap];
    const isValid = typeof disponibilite === 'number' && disponibilite >= 0 && disponibilite < icons.length;
    const Icon = isValid ? icons[disponibilite] : FaTimesCircle;
    const color = isValid ? colors[disponibilite] : 'secondary';
    const label = isValid ? labels[disponibilite] : 'Inconnu';
    return (
      <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium bg-${color}-100 text-${color}-800`}>
        <Icon className="mr-1 h-3 w-3" />
        {label}
      </span>
    );
  };

  // ========== RENDU ==========
  if (loading) {
    return <Loading size="lg" text="Chargement des médecins..." />;
  }

  if (!pagedData || pagedData.items.length === 0) {
    return (
      <div className="rounded-lg bg-white p-12 text-center shadow-sm">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-indigo-100 text-indigo-600">
          <FaUserMd size={40} />
        </div>
        <h3 className="mt-4 text-xl font-semibold text-gray-900">Aucun médecin trouvé</h3>
        <p className="mt-2 text-gray-500">
          {searchTerm || selectedSpecialite || selectedDisponibilite !== null
            ? 'Aucun résultat pour vos critères'
            : 'Commencez par ajouter un nouveau médecin'}
        </p>
        {(searchTerm || selectedSpecialite !== null || selectedDisponibilite !== null) && (
          <button onClick={clearFilters} className="mt-4 rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">
            Effacer les filtres
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-lg bg-white p-6 shadow-sm">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-2xl font-semibold text-gray-800">Gestion des médecins</h2>
            <p className="text-sm text-gray-500">
              <FaUserMd className="mr-1 inline" /> {pagedData.totalCount} médecin(s) trouvé(s)
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button onClick={handleStats} className="flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">
              <FaChartBar className="mr-2" /> Statistiques
            </button>
            <button onClick={() => setShowFilters(!showFilters)} className="flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">
              <FaFilter className="mr-2" /> Filtres
            </button>
            <button onClick={handleAdd} className="flex items-center rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500">
              <FaPlus className="mr-2" /> Nouveau médecin
            </button>
          </div>
        </div>

        {/* Filtres */}
        {showFilters && (
          <div className="mt-6 border-t border-gray-200 pt-6">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <form onSubmit={handleSearch} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Rechercher par nom, prénom, matricule..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                />
                <button type="submit" className="rounded-md bg-indigo-600 px-3 py-2 text-white hover:bg-indigo-500">
                  <FaSearch />
                </button>
              </form>
              <select
                value={selectedSpecialite ?? ''}
                onChange={(e) => setSelectedSpecialite(e.target.value ? Number(e.target.value) : null)}
                className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
              >
                <option value="">Toutes spécialités</option>
                {specialites.map(spec => (
                  <option key={spec.idSpecialite} value={spec.idSpecialite}>{spec.nomSpecialite}</option>
                ))}
              </select>
              <select
                value={selectedDisponibilite !== null ? selectedDisponibilite : ''}
                onChange={(e) => setSelectedDisponibilite(e.target.value ? Number(e.target.value) : null)}
                className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
              >
                <option value="">Toutes disponibilités</option>
                <option value={0}>Disponible</option>
                <option value={1}>En congé</option>
                <option value={2}>Absent</option>
                <option value={3}>En formation</option>
              </select>
            </div>
            {(selectedSpecialite !== null || selectedDisponibilite !== null || searchTerm) && (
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
      <div className="overflow-hidden rounded-lg bg-white shadow-sm">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Matricule</th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Nom & Prénom</th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Spécialité</th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Contact</th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Disponibilité</th>
              <th className="px-6 py-3 text-center text-xs font-medium uppercase tracking-wider text-gray-500">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 bg-white">
            {pagedData.items.map((medecin) => {
              const imageUrl = getImageUrl(medecin);
              const hasImageError = imageErrors.has(medecin.idMedecin);
              const specialiteName = getSpecialiteName(medecin);
              return (
                <tr key={medecin.idMedecin} className="cursor-pointer transition-colors hover:bg-gray-50">
                  <td className="whitespace-nowrap px-6 py-4">
                    <span className="inline-flex items-center rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-medium text-indigo-800">
                      <FaIdCard className="mr-1" /> {medecin.matricule}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-6 py-4">
                    <div className="flex items-center">
                      <div className="h-10 w-10 flex-shrink-0 overflow-hidden rounded-full bg-gradient-to-br from-indigo-100 to-purple-100">
                        {imageUrl && !hasImageError ? (
                          <img
                            src={imageUrl}
                            alt={`${medecin.prenom} ${medecin.nom}`}
                            className="h-full w-full object-cover"
                            onError={() => handleImageError(medecin.idMedecin)}
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-indigo-600">
                            <FaUserMd />
                          </div>
                        )}
                      </div>
                      <div className="ml-3">
                        <p className="text-sm font-medium text-gray-900">Dr. {medecin.nom} {medecin.prenom}</p>
                        <p className="text-sm text-gray-500">{medecin.qualification || 'Médecin'}</p>
                      </div>
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-6 py-4">
                    {specialiteName ? (
                      <span className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800">
                        <FaBuilding className="mr-1" /> {specialiteName}
                      </span>
                    ) : (
                      <span className="text-gray-400">-</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {medecin.email && <div className="flex items-center"><FaEnvelope className="mr-1 h-3 w-3" /> {medecin.email}</div>}
                    {medecin.telephone && <div className="flex items-center"><FaPhone className="mr-1 h-3 w-3" /> {medecin.telephone}</div>}
                  </td>
                  <td className="whitespace-nowrap px-6 py-4">
                    {getDisponibiliteBadge(medecin.disponibilite)}
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-center">
                    <div className="flex justify-center gap-2">
                      <button
                        onClick={() => handleViewDetails(medecin)}
                        className="rounded bg-gray-100 p-1.5 text-gray-600 hover:bg-gray-200"
                        title="Voir détails"
                      >
                        <FaEye />
                      </button>
                      <button
                        onClick={() => handleEdit(medecin)}
                        className="rounded bg-blue-100 p-1.5 text-blue-600 hover:bg-blue-200"
                        title="Modifier"
                      >
                        <FaEdit />
                      </button>
                      <button
                        onClick={() => handleDelete(medecin.idMedecin, medecin.nom, medecin.prenom)}
                        className="rounded bg-red-100 p-1.5 text-red-600 hover:bg-red-200"
                        title="Supprimer"
                      >
                        <FaTrash />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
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
    </div>
  );
};

export default MedecinsList;