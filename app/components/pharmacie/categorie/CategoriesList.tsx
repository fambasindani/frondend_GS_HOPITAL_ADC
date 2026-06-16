'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import { FaPlus, FaEdit, FaTrash, FaEye, FaFilter, FaTag } from 'react-icons/fa';
import { useConfirm } from 'react-use-confirming-dialog';
import Pagination from '@/app/ui/Pagination';
import Loading from '@/app/ui/Loading';
import { categorieService } from '@/app/services/categorieService';
import { Categorie } from '@/app/types/categorie';
import CategorieFormModal from './CategorieFormModal';

export default function CategoriesList() {
  const router = useRouter();
  const confirm = useConfirm();
  const [pagedData, setPagedData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ pageIndex: 1, pageSize: 10 });
  const [showModal, setShowModal] = useState(false);
  const [editingCategorie, setEditingCategorie] = useState<Categorie | null>(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const data = await categorieService.getAll(pagination.pageIndex, pagination.pageSize);
      setPagedData(data);
    } catch (error) {
      toast.error('Erreur de chargement');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [pagination.pageIndex]);

  const handleDelete = async (cat: Categorie) => {
    const ok = await confirm({
      title: 'Supprimer',
      message: `Supprimer la catégorie "${cat.nomCategorie}" ?`
    });
    if (!ok) return;
    try {
      await categorieService.delete(cat.idCategorie);
      toast.success('Catégorie supprimée');
      fetchData();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Erreur');
    }
  };

  const handleEdit = (c: Categorie) => {
    setEditingCategorie(c);
    setShowModal(true);
  };

  const handleAdd = () => {
    setEditingCategorie(null);
    setShowModal(true);
  };

  const handleModalClose = () => {
    setShowModal(false);
    setEditingCategorie(null);
    fetchData();
  };

  if (loading) return <Loading />;

  return (
    <div className="space-y-6 p-6 bg-gray-50 min-h-screen">
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex justify-between items-center flex-wrap gap-4">
          <div>
            <h2 className="text-2xl font-bold">Catégories de médicaments</h2>
            <p className="text-sm text-gray-500">{pagedData?.totalCount || 0} catégorie(s)</p>
          </div>
          <button onClick={handleAdd} className="bg-indigo-600 text-white px-4 py-2 rounded-lg flex items-center gap-2">
            <FaPlus /> Nouvelle catégorie
          </button>
        </div>
      </div>

      {pagedData?.items?.length === 0 ? (
        <div className="bg-white p-10 text-center rounded">Aucune catégorie</div>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase">Nom</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase">Code</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase">Description</th>
                  <th className="px-6 py-3 text-center text-xs font-medium uppercase">Nb médicaments</th>
                  <th className="px-6 py-3 text-center text-xs font-medium uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {pagedData.items.map((cat: Categorie) => (
                  <tr key={cat.idCategorie} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">{cat.nomCategorie}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{cat.codeCategorie || '-'}</td>
                    <td className="px-6 py-4 text-sm text-gray-600 max-w-md truncate">{cat.description || '-'}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-center">{cat.nombreMedicaments || 0}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <div className="flex justify-center gap-2">
                       
                        <button onClick={() => handleEdit(cat)} className="p-1.5 bg-blue-100 rounded">
                          <FaEdit />
                        </button>
                        <button onClick={() => handleDelete(cat)} className="p-1.5 bg-red-100 rounded">
                          <FaTrash />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {pagedData?.totalPages > 1 && (
            <Pagination
              pageIndex={pagedData.pageIndex}
              totalPages={pagedData.totalPages}
              onPageChange={(p) => setPagination(prev => ({ ...prev, pageIndex: p }))}
            />
          )}
        </div>
      )}

      <CategorieFormModal
        isOpen={showModal}
        onClose={handleModalClose}
        onSuccess={fetchData}
        initialData={editingCategorie}
      />
    </div>
  );
}