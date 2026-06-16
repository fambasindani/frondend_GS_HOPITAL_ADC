// app/pharmacie/fournisseurs/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import { FaPlus, FaEdit, FaTrash, FaEye, FaFilter, FaSearch } from 'react-icons/fa';
import { useConfirm } from 'react-use-confirming-dialog';
import Pagination from '@/app/ui/Pagination';
import Loading from '@/app/ui/Loading';
import { fournisseurService } from '@/app/services/fournisseurService';
import { Fournisseur } from '@/app/types/fournisseur';
import FournisseurFormModal from './FournisseurFormModal';

export default function FournisseursList() {
  const router = useRouter();
  const confirm = useConfirm();
  const [pagedData, setPagedData] = useState<{ items: Fournisseur[]; totalCount: number; pageIndex: number; totalPages: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchNom, setSearchNom] = useState('');
  const [filterActif, setFilterActif] = useState<boolean | undefined>(undefined);
  const [showFilters, setShowFilters] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingFournisseur, setEditingFournisseur] = useState<Fournisseur | null>(null);
  const [pagination, setPagination] = useState({ pageIndex: 1, pageSize: 10 });

  const fetchData = async () => {
    setLoading(true);
    try {
      const data = await fournisseurService.search({
        nom: searchNom || undefined,
        actif: filterActif,
        pageIndex: pagination.pageIndex,
        pageSize: pagination.pageSize,
      });
      setPagedData(data);
    } catch (error) {
      toast.error('Erreur de chargement');
      setPagedData({ items: [], totalCount: 0, pageIndex: 1, totalPages: 0 });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [pagination.pageIndex, pagination.pageSize, searchNom, filterActif]);

  const handleDelete = async (f: Fournisseur) => {
    const ok = await confirm({ title: 'Supprimer', message: `Supprimer "${f.nomFournisseur}" ?` });
    if (!ok) return;
    try {
      await fournisseurService.delete(f.idFournisseur);
      toast.success('Fournisseur supprimé');
      fetchData();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Erreur');
    }
  };

  const handleEdit = (f: Fournisseur) => {
    setEditingFournisseur(f);
    setShowModal(true);
  };

  const handleAdd = () => {
    setEditingFournisseur(null);
    setShowModal(true);
  };

  const handleModalClose = () => {
    setShowModal(false);
    setEditingFournisseur(null);
    fetchData();
  };

  if (loading) return <Loading />;
  if (!pagedData) return <div className="p-6 text-center">Aucune donnée</div>;

  return (
    <div className="space-y-6 p-6 bg-gray-50 min-h-screen">
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex flex-col md:flex-row justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold">Fournisseurs pharmaceutiques</h2>
            <p className="text-sm text-gray-500">{pagedData.totalCount || 0} fournisseurs</p>
          </div>
          <div className="flex gap-3">
            <button onClick={() => setShowFilters(!showFilters)} className="flex items-center gap-2 border px-4 py-2 rounded-lg">
              <FaFilter /> Filtres
            </button>
            <button onClick={handleAdd} className="bg-indigo-600 text-white px-4 py-2 rounded-lg flex items-center gap-2">
              <FaPlus /> Nouveau fournisseur
            </button>
          </div>
        </div>

        {showFilters && (
          <div className="mt-6 border-t pt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="relative">
              <FaSearch className="absolute left-3 top-3 text-gray-400" />
              <input
                type="text"
                placeholder="Rechercher par nom..."
                value={searchNom}
                onChange={(e) => setSearchNom(e.target.value)}
                className="w-full border rounded-md pl-10 p-2"
              />
            </div>
            <select
              value={filterActif === undefined ? '' : filterActif ? 'true' : 'false'}
              onChange={(e) => {
                const val = e.target.value;
                if (val === '') setFilterActif(undefined);
                else setFilterActif(val === 'true');
              }}
              className="border rounded-md p-2"
            >
              <option value="">Tous (actifs/inactifs)</option>
              <option value="true">Actifs</option>
              <option value="false">Inactifs</option>
            </select>
          </div>
        )}
      </div>

      {pagedData.items.length === 0 ? (
        <div className="bg-white p-10 text-center rounded">Aucun fournisseur</div>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold">Nom</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold">Contact</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold">Téléphone</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold">Email</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold">Délai livr.</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold">Actif</th>
                  <th className="px-6 py-3 text-center text-xs font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {pagedData.items.map((f: Fournisseur) => (
                  <tr key={f.idFournisseur} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm font-medium">{f.nomFournisseur}</td>
                    <td className="px-6 py-4 text-sm">{f.contactNom || '-'}</td>
                    <td className="px-6 py-4 text-sm">{f.telephone || '-'}</td>
                    <td className="px-6 py-4 text-sm">{f.email || '-'}</td>
                    <td className="px-6 py-4 text-sm">{f.delaiLivraison ? `${f.delaiLivraison} j` : '-'}</td>
                    <td className="px-6 py-4 text-sm">
                      {f.actif ? <span className="text-green-600">Oui</span> : <span className="text-red-600">Non</span>}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex justify-center gap-2">
                        <button onClick={() => router.push(`/pharmacie/fournisseurs/${f.idFournisseur}`)} className="p-2 bg-gray-100 rounded"><FaEye /></button>
                        <button onClick={() => handleEdit(f)} className="p-2 bg-blue-100 rounded"><FaEdit /></button>
                        <button onClick={() => handleDelete(f)} className="p-2 bg-red-100 rounded"><FaTrash /></button>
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
              onPageChange={(p) => setPagination(prev => ({ ...prev, pageIndex: p }))}
            />
          )}
        </div>
      )}

      <FournisseurFormModal
        isOpen={showModal}
        onClose={handleModalClose}
        onSuccess={fetchData}
        initialData={editingFournisseur}
      />
    </div>
  );
}