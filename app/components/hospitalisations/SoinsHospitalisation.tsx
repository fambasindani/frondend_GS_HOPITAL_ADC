'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { toast } from 'react-hot-toast';
import { FaPlus, FaTrash, FaEdit, FaEye, FaSearch, FaFilter, FaUserNurse } from 'react-icons/fa';
import { useConfirm } from 'react-use-confirming-dialog';
import { soinInfirmierService } from '@/app/services/soinInfirmierService';
import Pagination from '@/app/ui/Pagination';
import Loading from '@/app/ui/Loading';
import SoinInfirmierFormModal from './SoinInfirmierFormModal';
import type { SoinInfirmier } from '@/app/types/soin';

export default function SoinsInfirmiersList() {
  const router = useRouter();
  const confirm = useConfirm();
  const [soins, setSoins] = useState<SoinInfirmier[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [pagination, setPagination] = useState({ pageIndex: 1, pageSize: 10, totalPages: 0, totalCount: 0 });
  const [modalOpen, setModalOpen] = useState(false);
  const [editingSoin, setEditingSoin] = useState<SoinInfirmier | null>(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const params: any = {
        page: pagination.pageIndex - 1,
        size: pagination.pageSize,
      };
      if (searchTerm) params.typeSoin = searchTerm;
      if (typeFilter) params.typeSoin = typeFilter;
      const res = await soinInfirmierService.search(params);
      // Vérification de la structure de la réponse
      setSoins(res?.items || res?.content || []);
      setPagination(prev => ({
        ...prev,
        totalPages: res?.totalPages || res?.totalPages || 0,
        totalCount: res?.totalCount || res?.totalElements || 0,
      }));
    } catch (error) {
      console.error('Erreur fetchData:', error);
      toast.error('Erreur de chargement');
      setSoins([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [pagination.pageIndex, pagination.pageSize, searchTerm, typeFilter]);

  const handleDelete = async (id: number) => {
    const ok = await confirm({ title: 'Supprimer', message: 'Supprimer ce soin ?' });
    if (!ok) return;
    try {
      await soinInfirmierService.delete(id);
      toast.success('Soin supprimé');
      fetchData();
    } catch {
      toast.error('Erreur lors de la suppression');
    }
  };

  const handleEdit = (soin: SoinInfirmier) => {
    setEditingSoin(soin);
    setModalOpen(true);
  };

  const handleAdd = () => {
    setEditingSoin(null);
    setModalOpen(true);
  };

  const handleModalSuccess = () => {
    setModalOpen(false);
    fetchData();
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPagination(prev => ({ ...prev, pageIndex: 1 }));
    fetchData();
  };

  const clearFilters = () => {
    setSearchTerm('');
    setTypeFilter('');
    setPagination(prev => ({ ...prev, pageIndex: 1 }));
  };

  if (loading) return <Loading size="lg" text="Chargement des soins infirmiers..." />;

  return (
    <div className="space-y-6 p-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex justify-between items-center flex-wrap gap-4">
          <div>
            <h2 className="text-2xl font-bold">Soins infirmiers</h2>
            <p className="text-sm text-gray-500">{pagination.totalCount || 0} soin(s)</p>
          </div>
          <div className="flex gap-3">
            <button onClick={() => setShowFilters(!showFilters)} className="flex items-center gap-2 border px-4 py-2 rounded-lg">
              <FaFilter /> Filtres
            </button>
            <button onClick={handleAdd} className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-500">
              <FaPlus /> Nouveau soin
            </button>
          </div>
        </div>

        {showFilters && (
          <div className="mt-5 border-t pt-5 grid grid-cols-1 md:grid-cols-3 gap-4">
            <form onSubmit={handleSearch} className="flex gap-2 col-span-2">
              <input
                type="text"
                placeholder="Rechercher par type, description..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="flex-1 border p-2 rounded"
              />
              <button type="submit" className="bg-indigo-600 text-white px-4 py-2 rounded"><FaSearch /></button>
            </form>
            <input
              type="text"
              placeholder="Type de soin (ex: Pansement)"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="border p-2 rounded"
            />
            {(searchTerm || typeFilter) && (
              <div className="mt-4 text-right col-span-3">
                <button onClick={clearFilters} className="text-sm text-red-600 hover:text-red-700">Effacer les filtres</button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Table */}
      {soins.length === 0 ? (
        <div className="bg-white p-12 text-center rounded shadow">
          <FaUserNurse className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-lg font-medium">Aucun soin infirmier</h3>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="min-w-full divide-y">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold">Type</th>
                <th className="px-6 py-3 text-left text-xs font-semibold">Date</th>
                <th className="px-6 py-3 text-left text-xs font-semibold">Patient</th>
                <th className="px-6 py-3 text-left text-xs font-semibold">Infirmier</th>
                <th className="px-6 py-3 text-left text-xs font-semibold">Hospitalisation</th>
                <th className="px-6 py-3 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {soins.map((s) => (
                <tr key={s.idSoin} className="hover:bg-gray-50">
                  <td className="px-6 py-4">{s.typeSoin}</td>
                  <td className="px-6 py-4">{format(new Date(s.dateSoin), 'dd/MM/yyyy HH:mm')}</td>
                  <td className="px-6 py-4">{s.patientNom}</td>
                  <td className="px-6 py-4">{s.infirmierNom}</td>
                  <td className="px-6 py-4">#{s.idHospitalisation}</td>
                  <td className="px-6 py-4 text-center">
                    <div className="flex justify-center gap-2">
                      <button onClick={() => router.push(`/hospitalisations/soins/${s.idSoin}`)} className="p-2 bg-gray-100 rounded hover:bg-gray-200"><FaEye /></button>
                      <button onClick={() => handleEdit(s)} className="p-2 bg-blue-100 rounded hover:bg-blue-200"><FaEdit /></button>
                      <button onClick={() => handleDelete(s.idSoin)} className="p-2 bg-red-100 rounded hover:bg-red-200"><FaTrash /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {pagination.totalPages > 1 && (
            <div className="px-6 py-4 border-t">
              <Pagination pageIndex={pagination.pageIndex} totalPages={pagination.totalPages} onPageChange={(p) => setPagination(prev => ({...prev, pageIndex: p}))} />
            </div>
          )}
        </div>
      )}

      {/* Modal */}
      {modalOpen && (
        <SoinInfirmierFormModal
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          onSuccess={handleModalSuccess}
          initialData={editingSoin}
        />
      )}
    </div>
  );
}