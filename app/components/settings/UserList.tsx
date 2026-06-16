'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { toast } from 'react-hot-toast';
import { FaUsers, FaPlus, FaTrash, FaEdit, FaEye, FaSearch } from 'react-icons/fa';
import { useConfirm } from 'react-use-confirming-dialog';
import { userService } from '@/app/services/userService';
import UserFormModal from './UserFormModal';
import Pagination from '@/app/ui/Pagination';
import Loading from '@/app/ui/Loading';

export default function UserList() {
  const router = useRouter();
  const confirm = useConfirm();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [pageIndex, setPageIndex] = useState(1);
  const [pageSize] = useState(10);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<any>(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await userService.getAll(pageIndex, pageSize);
      setData(res);
    } catch {
      toast.error('Erreur de chargement');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [pageIndex]);

  const handleDelete = async (user: any) => {
    const ok = await confirm({ title: 'Supprimer', message: `Supprimer ${user.nom} ${user.prenom} ?` });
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
    // Ici on pourrait appeler un endpoint de recherche, mais pour l'exemple on recharge simplement
    fetchData();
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
    fetchData();
  };

  if (loading) return <Loading size="lg" text="Chargement des utilisateurs..." />;

  return (
    <div className="space-y-6 p-6 bg-gray-50 min-h-screen">
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex justify-between items-center flex-wrap gap-4">
          <div>
            <h2 className="text-2xl font-bold">Gestion des utilisateurs</h2>
            <p className="text-sm text-gray-500">{data?.totalCount || 0} utilisateur(s)</p>
          </div>
          <button
            onClick={openCreateModal}
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg flex items-center gap-2"
          >
            <FaPlus /> Nouvel utilisateur
          </button>
        </div>
        <form onSubmit={handleSearch} className="mt-4 flex gap-2">
          <input
            type="text"
            placeholder="Rechercher par nom, email..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="flex-1 border rounded p-2"
          />
          <button type="submit" className="bg-gray-200 px-4 rounded"><FaSearch /></button>
        </form>
      </div>

      {data?.items?.length === 0 ? (
        <div className="bg-white p-12 text-center rounded shadow">
          <FaUsers className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-lg font-medium">Aucun utilisateur</h3>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="min-w-full divide-y">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold">ID</th>
                <th className="px-6 py-3 text-left text-xs font-semibold">Nom</th>
                <th className="px-6 py-3 text-left text-xs font-semibold">Email</th>
                <th className="px-6 py-3 text-left text-xs font-semibold">Rôle</th>
                <th className="px-6 py-3 text-left text-xs font-semibold">Actif</th>
                <th className="px-6 py-3 text-left text-xs font-semibold">Date création</th>
                <th className="px-6 py-3 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {data.items.map((user: any) => (
                <tr key={user.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">{user.id}</td>
                  <td className="px-6 py-4">{user.nom} {user.prenom}</td>
                  <td className="px-6 py-4">{user.email}</td>
                  <td className="px-6 py-4">
                    <span className="px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800">{user.role}</span>
                  </td>
                  <td className="px-6 py-4">
                    {user.actif ? <span className="text-green-600">✓ Actif</span> : <span className="text-red-600">✗ Inactif</span>}
                  </td>
                  <td className="px-6 py-4 text-sm">{format(new Date(user.dateCreation), 'dd/MM/yyyy')}</td>
                  <td className="px-6 py-4 text-center">
                    <div className="flex justify-center gap-2">
                      <button onClick={() => router.push(`/admin/users/${user.id}/details`)} className="p-2 bg-gray-100 rounded-full hover:bg-gray-200" title="Détails"><FaEye className="text-gray-600" /></button>
                      <button onClick={() => openEditModal(user)} className="p-2 bg-blue-100 rounded-full hover:bg-blue-200" title="Modifier"><FaEdit className="text-blue-600" /></button>
                      <button onClick={() => handleDelete(user)} className="p-2 bg-red-100 rounded-full hover:bg-red-200" title="Supprimer"><FaTrash className="text-red-600" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {data.totalPages > 1 && (
            <div className="px-6 py-4 border-t">
              <Pagination pageIndex={data.pageIndex} totalPages={data.totalPages} onPageChange={setPageIndex} />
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