'use client';
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import { FaUsers, FaPlus, FaEdit, FaTrash, FaSearch, FaUserTag } from 'react-icons/fa';
import { useConfirm } from 'react-use-confirming-dialog';
import Pagination from '@/app/ui/Pagination';
import Loading from '@/app/ui/Loading';
import { personnelService } from '@/app/services/personnelService';
import type { PersonnelResponse } from '@/app/types/personnel';
import { GenreLabels } from '@/app/types/personnel';

const PersonnelList = () => {
  const router = useRouter();
  const confirm = useConfirm();
  const [personnel, setPersonnel] = useState<PersonnelResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [pagination, setPagination] = useState({ pageIndex: 1, pageSize: 10, totalPages: 0, totalCount: 0 });

  const fetchData = async (page: number, keyword = '') => {
    setLoading(true);
    try {
      const res = keyword ? await personnelService.search(keyword, page, pagination.pageSize) : await personnelService.getAll(page, pagination.pageSize);
      setPersonnel(res.items);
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
  }, [pagination.pageIndex, searchTerm]);

  const handleDelete = async (id: number, nom: string, prenom: string) => {
    const ok = await confirm({
      title: 'Confirmation',
      message: `Supprimer ${nom} ${prenom} ?`,
      confirmText: 'Oui',
      cancelText: 'Annuler',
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
    fetchData(1, searchTerm);
  };

  const clearSearch = () => {
    setSearchTerm('');
    setPagination(prev => ({ ...prev, pageIndex: 1 }));
  };

  if (loading) return <Loading />;

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="rounded-lg bg-white p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold text-gray-800">Gestion du personnel</h2>
            <p className="text-sm text-gray-500">
              <FaUsers className="inline mr-1" /> {pagination.totalCount} agent(s)
            </p>
          </div>
          <button
            onClick={() => router.push('/personnel/nouveau')}
            className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700"
          >
            <FaPlus /> Nouveau
          </button>
        </div>
        <form onSubmit={handleSearch} className="mt-4 flex gap-2">
          <input
            type="text"
            placeholder="Rechercher par nom, prénom, matricule, fonction..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="flex-1 border rounded-md px-3 py-2"
          />
          <button type="submit" className="bg-gray-200 px-4 rounded-md"><FaSearch /></button>
          {searchTerm && (
            <button type="button" onClick={clearSearch} className="text-red-600 px-3">Effacer</button>
          )}
        </form>
      </div>

      <div className="mt-6 bg-white rounded-lg shadow-sm overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">Matricule</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">Nom & Prénom</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">Fonction</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">Service</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">Contact</th>
              <th className="px-6 py-3 text-center text-xs font-medium text-gray-500">Actions</th>
            </tr>
          </thead>
          <tbody>
            {personnel.map((p) => (
              <tr key={p.idPersonnel} className="hover:bg-gray-50">
                <td className="px-6 py-4 text-sm font-mono">{p.matricule}</td>
                <td className="px-6 py-4 font-medium">{p.nom} {p.prenom}</td>
                <td className="px-6 py-4">{p.fonction}</td>
                <td className="px-6 py-4">{p.service || '-'}</td>
                <td className="px-6 py-4 text-sm">
                  {p.email && <div className="truncate max-w-[200px]">{p.email}</div>}
                  {p.telephone && <div>{p.telephone}</div>}
                </td>
                <td className="px-6 py-4 text-center">
                  <div className="flex justify-center gap-2">
                    <button
                      onClick={() => router.push(`/personnel/${p.idPersonnel}`)}
                      className="text-blue-600 hover:text-blue-800"
                      title="Détails"
                    >
                      <FaUserTag />
                    </button>
                    <button
                      onClick={() => router.push(`/personnel/${p.idPersonnel}/modifier`)}
                      className="text-green-600 hover:text-green-800"
                      title="Modifier"
                    >
                      <FaEdit />
                    </button>
                    <button
                      onClick={() => handleDelete(p.idPersonnel, p.nom, p.prenom)}
                      className="text-red-600 hover:text-red-800"
                      title="Supprimer"
                    >
                      <FaTrash />
                    </button>
                  </div>
                 </td>
               </tr>
            ))}
            {personnel.length === 0 && (
              <tr>
                <td colSpan={6} className="text-center py-8 text-gray-500">Aucun personnel trouvé</td>
              </tr>
            )}
          </tbody>
         </table>
      </div>

      {pagination.totalPages > 1 && (
        <Pagination
          pageIndex={pagination.pageIndex}
          totalPages={pagination.totalPages}
          onPageChange={(page) => setPagination(prev => ({ ...prev, pageIndex: page }))}
        />
      )}
    </div>
  );
};

export default PersonnelList;