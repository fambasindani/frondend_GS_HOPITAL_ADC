'use client';
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import { FaUsers, FaPlus, FaEdit, FaTrash, FaSearch, FaFilter, FaIdCard, FaPhone, FaEnvelope, FaBriefcase, FaUserTag, FaUser } from 'react-icons/fa';
import { useConfirm } from 'react-use-confirming-dialog';
import Pagination from '@/app/ui/Pagination';
import Loading from '@/app/ui/Loading';
import { personnelService } from '@/app/services/personnelService';
import type { PersonnelResponse } from '@/app/types/personnel';
import { GenreLabels, TypeContratLabels } from '@/app/types/personnel';

const PersonnelList = () => {
  const router = useRouter();
  const confirm = useConfirm();
  const [personnel, setPersonnel] = useState<PersonnelResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGenre, setSelectedGenre] = useState<string | null>(null);
  const [selectedFonction, setSelectedFonction] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [pagination, setPagination] = useState({ pageIndex: 1, pageSize: 10, totalPages: 0, totalCount: 0 });

  const fetchData = async (page: number, keyword = '') => {
    setLoading(true);
    try {
      // Utiliser search avec les filtres si disponibles
      const res = keyword || selectedGenre || selectedFonction
        ? await personnelService.search(keyword, page, pagination.pageSize)
        : await personnelService.getAll(page, pagination.pageSize);
      
      // Filtrage supplémentaire côté front si nécessaire
      let items = res.items;
      if (selectedGenre) {
        items = items.filter(p => p.genre === selectedGenre);
      }
      if (selectedFonction) {
        items = items.filter(p => p.fonction?.toLowerCase().includes(selectedFonction.toLowerCase()));
      }
      
      setPersonnel(items);
      setPagination({
        pageIndex: res.pageIndex,
        pageSize: res.pageSize,
        totalPages: res.totalPages,
        totalCount: res.totalCount,
      });
    } catch (error) {
      toast.error('Erreur lors du chargement');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData(pagination.pageIndex, searchTerm);
  }, [pagination.pageIndex, searchTerm, selectedGenre, selectedFonction]);

  const handleDelete = async (id: number, nom: string, prenom: string) => {
    const ok = await confirm({
      title: 'Confirmation de suppression',
      message: `Supprimer ${nom} ${prenom} ?`,
      confirmText: 'Oui, supprimer',
      cancelText: 'Annuler',
      confirmColor: '#d33',
    });
    if (ok) {
      await personnelService.delete(id);
      toast.success('Supprimé');
      fetchData(1, searchTerm);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPagination(prev => ({ ...prev, pageIndex: 1 }));
  };

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedGenre(null);
    setSelectedFonction(null);
    setPagination(prev => ({ ...prev, pageIndex: 1 }));
  };

  const getInitials = (nom: string, prenom: string) => {
    return `${nom.charAt(0)}${prenom.charAt(0)}`.toUpperCase();
  };

  const getGenreBadge = (genre: string) => {
    const colors: Record<string, string> = {
      M: 'bg-blue-100 text-blue-800',
      F: 'bg-pink-100 text-pink-800',
    };
    return (
      <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${colors[genre] || 'bg-gray-100'}`}>
        {GenreLabels[genre as keyof typeof GenreLabels] || genre}
      </span>
    );
  };

  const getContratBadge = (contrat: string | null) => {
    if (!contrat) return null;
    const colors: Record<string, string> = {
      CDI: 'bg-green-100 text-green-800',
      CDD: 'bg-yellow-100 text-yellow-800',
      STAGE: 'bg-purple-100 text-purple-800',
      FREELANCE: 'bg-orange-100 text-orange-800',
    };
    return (
      <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${colors[contrat] || 'bg-gray-100'}`}>
        {TypeContratLabels[contrat as keyof typeof TypeContratLabels] || contrat}
      </span>
    );
  };

  // Fonctions disponibles (extraites des données pour les filtres)
  const fonctions = [...new Set(personnel.map(p => p.fonction).filter(Boolean))];

  if (loading) return <Loading size="lg" text="Chargement du personnel..." />;

  return (
    <div className="space-y-6 p-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="rounded-lg bg-white p-6 shadow-sm">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-2xl font-semibold text-gray-800">Gestion du personnel</h2>
            <p className="text-sm text-gray-500">
              <FaUsers className="inline mr-1" /> {pagination.totalCount} agent(s) trouvé(s)
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              <FaFilter /> Filtres
            </button>
            <button
              onClick={() => router.push('/personnel/nouveau')}
              className="flex items-center gap-2 rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500"
            >
              <FaPlus /> Nouveau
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
                value={selectedGenre || ''}
                onChange={(e) => setSelectedGenre(e.target.value || null)}
                className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
              >
                <option value="">Tous genres</option>
                <option value="M">Masculin</option>
                <option value="F">Féminin</option>
              </select>
              <select
                value={selectedFonction || ''}
                onChange={(e) => setSelectedFonction(e.target.value || null)}
                className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
              >
                <option value="">Toutes fonctions</option>
                {fonctions.map(f => (
                  <option key={f} value={f}>{f}</option>
                ))}
              </select>
            </div>
            {(searchTerm || selectedGenre || selectedFonction) && (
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
      {personnel.length === 0 ? (
        <div className="rounded-lg bg-white p-12 text-center shadow-sm">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-indigo-100 text-indigo-600">
            <FaUsers size={40} />
          </div>
          <h3 className="mt-4 text-xl font-semibold text-gray-900">Aucun personnel trouvé</h3>
          <p className="mt-2 text-gray-500">
            {searchTerm || selectedGenre || selectedFonction
              ? 'Aucun résultat pour vos critères'
              : 'Commencez par ajouter un nouveau membre du personnel'}
          </p>
          {(searchTerm || selectedGenre || selectedFonction) && (
            <button onClick={clearFilters} className="mt-4 rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">
              Effacer les filtres
            </button>
          )}
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Matricule</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Nom & Prénom</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Fonction</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Genre</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Contact</th>
                  <th className="px-6 py-3 text-center text-xs font-medium uppercase tracking-wider text-gray-500">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 bg-white">
                {personnel.map((p) => (
                  <tr key={p.idPersonnel} className="cursor-pointer transition hover:bg-gray-50">
                    <td className="whitespace-nowrap px-6 py-4">
                      <span className="inline-flex items-center rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-medium text-indigo-800">
                        <FaIdCard className="mr-1" /> {p.matricule}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <div className="flex items-center">
                        <div className="h-10 w-10 flex-shrink-0 overflow-hidden rounded-full bg-gradient-to-br from-indigo-100 to-purple-100 flex items-center justify-center">
                          <span className="text-sm font-medium text-indigo-700">
                            {getInitials(p.nom, p.prenom)}
                          </span>
                        </div>
                        <div className="ml-3">
                          <p className="text-sm font-medium text-gray-900">{p.nom} {p.prenom}</p>
                          <p className="text-xs text-gray-500">{p.service || 'Aucun service'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <div className="flex flex-col gap-1">
                        <span className="text-sm text-gray-900">{p.fonction}</span>
                        {p.typeContrat && getContratBadge(p.typeContrat)}
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      {getGenreBadge(p.genre)}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {p.email && (
                        <div className="flex items-center">
                          <FaEnvelope className="mr-1 h-3 w-3 text-gray-400" />
                          <span className="truncate max-w-[150px]">{p.email}</span>
                        </div>
                      )}
                      {p.telephone && (
                        <div className="flex items-center mt-1">
                          <FaPhone className="mr-1 h-3 w-3 text-gray-400" />
                          <span>{p.telephone}</span>
                        </div>
                      )}
                      {!p.email && !p.telephone && <span className="text-gray-400 text-xs">-</span>}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-center">
                      <div className="flex justify-center gap-2">
                        <button
                          onClick={() => router.push(`/personnel/${p.idPersonnel}`)}
                          className="rounded bg-gray-100 p-1.5 text-gray-600 hover:bg-gray-200"
                          title="Voir détails"
                        >
                          <FaUserTag />
                        </button>
                        <button
                          onClick={() => router.push(`/personnel/${p.idPersonnel}/modifier`)}
                          className="rounded bg-blue-100 p-1.5 text-blue-600 hover:bg-blue-200"
                          title="Modifier"
                        >
                          <FaEdit />
                        </button>
                        <button
                          onClick={() => handleDelete(p.idPersonnel, p.nom, p.prenom)}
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
          {pagination.totalPages > 1 && (
            <div className="px-6 py-4 border-t border-gray-200">
              <Pagination
                pageIndex={pagination.pageIndex}
                totalPages={pagination.totalPages}
                totalCount={pagination.totalCount}
                pageSize={pagination.pageSize}
                onPageChange={(page) => setPagination(prev => ({ ...prev, pageIndex: page }))}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default PersonnelList;