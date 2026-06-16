'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import { FaPlus, FaEdit, FaTrash, FaEye, FaSearch, FaFilter } from 'react-icons/fa';
import { useConfirm } from 'react-use-confirming-dialog';
import Pagination from '@/app/ui/Pagination';
import Loading from '@/app/ui/Loading';
import { medicamentService } from '@/app/services/medicamentService';
import { Medicament } from '@/app/types/medicament';
import { CategorieSelect } from '@/app/components/common/CategorieSelect';

export default function MedicamentsList() {
  const router = useRouter();
  const confirm = useConfirm();
  const [pagedData, setPagedData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [searchNom, setSearchNom] = useState('');
  const [selectedCategorie, setSelectedCategorie] = useState<number | null>(null);
  const [filterActif, setFilterActif] = useState<boolean | undefined>(undefined);
  const [showFilters, setShowFilters] = useState(false);
  const [pagination, setPagination] = useState({ pageIndex: 1, pageSize: 10 });

  const fetchData = async () => {
    setLoading(true);
    try {
      const data = await medicamentService.search(
        searchNom || undefined,
        selectedCategorie || undefined,
        filterActif,
        pagination.pageIndex,
        pagination.pageSize
      );
      setPagedData(data);
    } catch (error) {
      toast.error('Erreur de chargement');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [pagination.pageIndex, pagination.pageSize, searchNom, selectedCategorie, filterActif]);

  const handleDelete = async (med: Medicament) => {
    const ok = await confirm({ title: 'Supprimer', message: `Supprimer "${med.nomCommercial}" ?` });
    if (!ok) return;
    try {
      await medicamentService.delete(med.idMedicament);
      toast.success('Médicament supprimé');
      fetchData();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Erreur');
    }
  };

  if (loading) return <Loading />;

  return (
    <div className="space-y-6 p-6 bg-gray-50 min-h-screen">
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex flex-col md:flex-row justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold">Médicaments</h2>
            <p className="text-sm text-gray-500">{pagedData?.totalCount || 0} produits</p>
          </div>
          <div className="flex gap-3">
            <button onClick={() => setShowFilters(!showFilters)} className="flex items-center gap-2 border px-4 py-2 rounded-lg">
              <FaFilter /> Filtres
            </button>
            <button onClick={() => router.push('/pharmacie/medicaments/nouveau')} className="bg-indigo-600 text-white px-4 py-2 rounded-lg flex items-center gap-2">
              <FaPlus /> Nouveau médicament
            </button>
          </div>
        </div>

        {showFilters && (
          <div className="mt-6 border-t pt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
            <input
              type="text"
              placeholder="Rechercher par nom..."
              value={searchNom}
              onChange={(e) => setSearchNom(e.target.value)}
              className="border rounded-md p-2"
            />
            <div>
              <CategorieSelect
                value={selectedCategorie}
                onChange={setSelectedCategorie}
                placeholder="Toutes catégories"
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

      {pagedData?.items?.length === 0 ? (
        <div className="bg-white p-10 text-center rounded">Aucun médicament</div>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold">Code CIP</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold">Nom commercial</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold">Catégorie</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold">Prix vente ($)</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold">Actif</th>
                  <th className="px-6 py-3 text-center text-xs font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {pagedData.items.map((med: Medicament) => (
                  <tr key={med.idMedicament} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm font-mono">{med.codeCip}</td>
                    <td className="px-6 py-4 text-sm font-medium">{med.nomCommercial}</td>
                    <td className="px-6 py-4 text-sm">{med.nomCategorie  || '-'}</td>
                    <td className="px-6 py-4 text-sm">{med.prixVente ? `$${med.prixVente.toFixed(2)}` : '-'}</td>
                    <td className="px-6 py-4 text-sm">
                      {med.actif ? <span className="text-green-600">Oui</span> : <span className="text-red-600">Non</span>}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex justify-center gap-2">
                        <button onClick={() => router.push(`/pharmacie/medicaments/${med.idMedicament}`)} className="p-2 bg-gray-100 rounded"><FaEye /></button>
                        <button onClick={() => router.push(`/pharmacie/medicaments/${med.idMedicament}/modifier`)} className="p-2 bg-blue-100 rounded"><FaEdit /></button>
                        <button onClick={() => handleDelete(med)} className="p-2 bg-red-100 rounded"><FaTrash /></button>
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
    </div>
  );
}