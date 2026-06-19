'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { toast } from 'react-hot-toast';
import { FaUsers, FaPlus, FaTrash, FaEdit, FaEye, FaSearch, FaFilter, FaUser, FaEnvelope, FaCalendarAlt, FaCheckCircle, FaTimesCircle } from 'react-icons/fa';
import { useConfirm } from 'react-use-confirming-dialog';
import { userService } from '@/app/services/userService';
import UserFormModal from './UserFormModal';
import Pagination from '@/app/ui/Pagination';
import Loading from '@/app/ui/Loading';

const roleColors: Record<string, string> = {
  ADMIN: 'bg-purple-100 text-purple-800',
  PHARMACIEN: 'bg-blue-100 text-blue-800',
  MEDECIN: 'bg-green-100 text-green-800',
  SECRETAIRE: 'bg-yellow-100 text-yellow-800',
};

export default function UserList() {
  const router = useRouter();
  const confirm = useConfirm();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRole, setSelectedRole] = useState<string | null>(null);
  const [selectedActive, setSelectedActive] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [pageIndex, setPageIndex] = useState(1);
  const [pageSize] = useState(10);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<any>(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await userService.getAll(pageIndex, pageSize);
      
      // Filtrage côté front
      let items = res.items;
      if (selectedRole) {
        items = items.filter((u: any) => u.role === selectedRole);
      }
      if (selectedActive !== null) {
        const isActive = selectedActive === 'true';
        items = items.filter((u: any) => u.actif === isActive);
      }
      if (searchTerm) {
        const term = searchTerm.toLowerCase();
        items = items.filter((u: any) =>
          u.nom.toLowerCase().includes(term) ||
          u.prenom.toLowerCase().includes(term) ||
          u.email.toLowerCase().includes(term)
        );
      }
      
      setData({
        ...res,
        items: items,
        totalCount: items.length,
        totalPages: Math.ceil(items.length / pageSize),
      });
    } catch {
      toast.error('Erreur de chargement');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [pageIndex, selectedRole, selectedActive, searchTerm]);

  const handleDelete = async (user: any) => {
    const ok = await confirm({
      title: 'Confirmation de suppression',
      message: `Supprimer ${user.nom} ${user.prenom} ?`,
      confirmText: 'Oui, supprimer',
      cancelText: 'Annuler',
      confirmColor: '#d33',
    });
    if (!ok) return;
    try {
      await userService.delete(user.id);
      toast.success('Utilisateur supprimé');
      fetchData();
    } catch {
      toast.error('Erreur');
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPageIndex(1);
    fetchData();
  };

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedRole(null);
    setSelectedActive(null);
    setPageIndex(1);
  };

  const openCreateModal = () => {
    setEditingUser(null);
    setModalOpen(true);
  };

  const openEditModal = (user: any) => {
    setEditingUser(user);
    setModalOpen(true);
  };

  const handleModalSuccess = () => {
    setModalOpen(false);
    fetchData();
  };

  const getInitials = (nom: string, prenom: string) => {
    return `${nom.charAt(0)}${prenom.charAt(0)}`.toUpperCase();
  };

  const getRoleBadge = (role: string) => {
    return (
      <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${roleColors[role] || 'bg-gray-100 text-gray-800'}`}>
        {role}
      </span>
    );
  };

  if (loading) return <Loading size="lg" text="Chargement des utilisateurs..." />;

  return (
    <div className="space-y-6 p-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="rounded-lg bg-white p-6 shadow-sm">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-2xl font-semibold text-gray-800">Gestion des utilisateurs</h2>
            <p className="text-sm text-gray-500">
              <FaUsers className="inline mr-1" /> {data?.totalCount || 0} utilisateur(s) trouvé(s)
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
              onClick={openCreateModal}
              className="flex items-center gap-2 rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500"
            >
              <FaPlus /> Nouvel utilisateur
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
                  placeholder="Rechercher par nom, prénom, email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                />
                <button type="submit" className="rounded-md bg-indigo-600 px-3 py-2 text-white hover:bg-indigo-500">
                  <FaSearch />
                </button>
              </form>
              <select
                value={selectedRole || ''}
                onChange={(e) => setSelectedRole(e.target.value || null)}
                className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
              >
                <option value="">Tous les rôles</option>
                <option value="ADMIN">Admin</option>
                <option value="PHARMACIEN">Pharmacien</option>
                <option value="MEDECIN">Médecin</option>
                <option value="SECRETAIRE">Secrétaire</option>
              </select>
              <select
                value={selectedActive || ''}
                onChange={(e) => setSelectedActive(e.target.value || null)}
                className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
              >
                <option value="">Tous les statuts</option>
                <option value="true">Actif</option>
                <option value="false">Inactif</option>
              </select>
            </div>
            {(searchTerm || selectedRole || selectedActive) && (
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
      {data?.items?.length === 0 ? (
        <div className="rounded-lg bg-white p-12 text-center shadow-sm">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-indigo-100 text-indigo-600">
            <FaUsers size={40} />
          </div>
          <h3 className="mt-4 text-xl font-semibold text-gray-900">Aucun utilisateur trouvé</h3>
          <p className="mt-2 text-gray-500">
            {searchTerm || selectedRole || selectedActive
              ? 'Aucun résultat pour vos critères'
              : 'Commencez par créer un nouvel utilisateur'}
          </p>
          {(searchTerm || selectedRole || selectedActive) && (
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
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">ID</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Nom & Prénom</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Email</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Rôle</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Statut</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Date création</th>
                  <th className="px-6 py-3 text-center text-xs font-medium uppercase tracking-wider text-gray-500">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 bg-white">
                {data.items.map((user: any) => (
                  <tr key={user.id} className="cursor-pointer transition hover:bg-gray-50">
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">{user.id}</td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <div className="flex items-center">
                        <div className="h-10 w-10 flex-shrink-0 overflow-hidden rounded-full bg-gradient-to-br from-indigo-100 to-purple-100 flex items-center justify-center">
                          <span className="text-sm font-medium text-indigo-700">
                            {getInitials(user.nom, user.prenom)}
                          </span>
                        </div>
                        <div className="ml-3">
                          <p className="text-sm font-medium text-gray-900">{user.nom} {user.prenom}</p>
                        </div>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <div className="flex items-center gap-1">
                        <FaEnvelope className="h-3 w-3 text-gray-400" />
                        <span className="text-sm text-gray-600">{user.email}</span>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      {getRoleBadge(user.role)}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      {user.actif ? (
                        <span className="inline-flex items-center gap-1 text-sm font-medium text-green-600">
                          <FaCheckCircle className="h-4 w-4" /> Actif
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-sm font-medium text-red-600">
                          <FaTimesCircle className="h-4 w-4" /> Inactif
                        </span>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <div className="flex items-center gap-1 text-sm text-gray-500">
                        <FaCalendarAlt className="h-3 w-3 text-gray-400" />
                        {format(new Date(user.dateCreation), 'dd/MM/yyyy')}
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-center">
                      <div className="flex justify-center gap-2">
                        <button
                          onClick={() => router.push(`/admin/users/${user.id}/details`)}
                          className="rounded bg-gray-100 p-1.5 text-gray-600 hover:bg-gray-200"
                          title="Voir détails"
                        >
                          <FaEye />
                        </button>
                        <button
                          onClick={() => openEditModal(user)}
                          className="rounded bg-blue-100 p-1.5 text-blue-600 hover:bg-blue-200"
                          title="Modifier"
                        >
                          <FaEdit />
                        </button>
                        <button
                          onClick={() => handleDelete(user)}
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
          {data.totalPages > 1 && (
            <div className="px-6 py-4 border-t border-gray-200">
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

      <UserFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSuccess={handleModalSuccess}
        initialData={editingUser}
      />
    </div>
  );
}