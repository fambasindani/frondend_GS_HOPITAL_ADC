// app/pharmacie/commandes/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import { FaPlus, FaEdit, FaTrash, FaEye, FaFilter } from 'react-icons/fa';
import { useConfirm } from 'react-use-confirming-dialog';
import Pagination from '@/app/ui/Pagination';
import Loading from '@/app/ui/Loading';
import { commandeService } from '@/app/services/commandeService';
import { CommandeFournisseur, StatutCommandeFournisseur } from '@/app/types/commande';
import { fournisseurService } from '@/app/services/fournisseurService';

const statutColors: Record<StatutCommandeFournisseur, string> = {
  En_attente: 'bg-yellow-100 text-yellow-800',
  Confirmée: 'bg-blue-100 text-blue-800',
  Expédiée: 'bg-purple-100 text-purple-800',
  Reçue_partiellement: 'bg-orange-100 text-orange-800',
  Reçue_complètement: 'bg-green-100 text-green-800',
  Annulée: 'bg-red-100 text-red-800'
};

export default function CommandesList() {
  const router = useRouter();
  const confirm = useConfirm();
  const [pagedData, setPagedData] = useState<{
    items: CommandeFournisseur[];
    totalCount: number;
    pageIndex: number;
    totalPages: number;
  }>({
    items: [],
    totalCount: 0,
    pageIndex: 1,
    totalPages: 0
  });
  const [loading, setLoading] = useState(true);
  const [filterStatut, setFilterStatut] = useState('');
  const [filterFournisseur, setFilterFournisseur] = useState<number | undefined>();
  const [dateStart, setDateStart] = useState('');
  const [dateEnd, setDateEnd] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [pagination, setPagination] = useState({ pageIndex: 1, pageSize: 10 });
  const [fournisseurs, setFournisseurs] = useState<{ id: number; nom: string }[]>([]);

  useEffect(() => {
    fournisseurService.getAll(1, 100).then(res => {
      setFournisseurs(res.items.map(f => ({ id: f.idFournisseur, nom: f.nomFournisseur })));
    }).catch(console.error);
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const data = await commandeService.search({
        statut: filterStatut as StatutCommandeFournisseur || undefined,
        idFournisseur: filterFournisseur,
        dateStart: dateStart || undefined,
        dateEnd: dateEnd || undefined,
        pageIndex: pagination.pageIndex,
        pageSize: pagination.pageSize
      });
      setPagedData(data);
    } catch (error) {
      toast.error('Erreur de chargement');
      setPagedData(prev => ({ ...prev, items: [], totalCount: 0, totalPages: 0 }));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [pagination.pageIndex, pagination.pageSize, filterStatut, filterFournisseur, dateStart, dateEnd]);

  const handleDelete = async (cmd: CommandeFournisseur) => {
    const ok = await confirm({ title: 'Supprimer', message: `Supprimer la commande ${cmd.numeroCommande} ?` });
    if (!ok) return;
    try {
      await commandeService.delete(cmd.idCommande);
      toast.success('Commande supprimée');
      fetchData();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Erreur');
    }
  };

  if (loading) return <Loading />;

  return (
    <div className="space-y-6 p-6 bg-gray-50 min-h-screen">
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex justify-between items-center flex-wrap gap-4">
          <div>
            <h2 className="text-2xl font-bold">Commandes fournisseurs</h2>
            <p className="text-sm text-gray-500">{pagedData.totalCount} commandes</p>
          </div>
          <div className="flex gap-3">
            <button onClick={() => setShowFilters(!showFilters)} className="flex items-center gap-2 border px-4 py-2 rounded-lg">
              <FaFilter /> Filtres
            </button>
            <button onClick={() => router.push('/pharmacie/commandes/nouvelle')} className="bg-indigo-600 text-white px-4 py-2 rounded-lg flex items-center gap-2">
              <FaPlus /> Nouvelle commande
            </button>
          </div>
        </div>

        {showFilters && (
          <div className="mt-6 border-t pt-6 grid grid-cols-1 md:grid-cols-4 gap-4">
            <select value={filterStatut} onChange={e => setFilterStatut(e.target.value)} className="border p-2 rounded">
              <option value="">Tous statuts</option>
              {Object.values(StatutCommandeFournisseur).map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            <select value={filterFournisseur ?? ''} onChange={e => setFilterFournisseur(e.target.value ? Number(e.target.value) : undefined)} className="border p-2 rounded">
              <option value="">Tous fournisseurs</option>
              {fournisseurs.map(f => <option key={f.id} value={f.id}>{f.nom}</option>)}
            </select>
            <input type="date" value={dateStart} onChange={e => setDateStart(e.target.value)} placeholder="Date début" className="border p-2 rounded" />
            <input type="date" value={dateEnd} onChange={e => setDateEnd(e.target.value)} placeholder="Date fin" className="border p-2 rounded" />
          </div>
        )}
      </div>

      {pagedData.items.length === 0 ? (
        <div className="bg-white p-10 text-center rounded">Aucune commande</div>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">N° Commande</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Fournisseur</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Statut</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Montant ($)</th>
                  <th className="px-6 py-3 text-center text-xs font-medium uppercase text-gray-500">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 bg-white">
                {pagedData.items.map((cmd) => (
                  <tr key={cmd.idCommande} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-900">{cmd.numeroCommande}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{cmd.fournisseurNom}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {new Date(cmd.dateCommande).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${statutColors[cmd.statut]}`}>
                        {cmd.statut}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {cmd.montantTotal ? `$${cmd.montantTotal.toFixed(2)}` : '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <div className="flex justify-center gap-2">
                        <button onClick={() => router.push(`/pharmacie/commandes/${cmd.idCommande}`)} className="p-2 bg-gray-100 rounded hover:bg-gray-200" title="Détails">
                          <FaEye />
                        </button>
                        <button onClick={() => router.push(`/pharmacie/commandes/${cmd.idCommande}/modifier`)} className="p-2 bg-blue-100 rounded hover:bg-blue-200" title="Modifier">
                          <FaEdit />
                        </button>
                        <button onClick={() => handleDelete(cmd)} className="p-2 bg-red-100 rounded hover:bg-red-200" title="Supprimer">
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
            <div className="p-4 border-t border-gray-200">
              <Pagination
                pageIndex={pagedData.pageIndex}
                totalPages={pagedData.totalPages}
                onPageChange={(page) => setPagination(prev => ({ ...prev, pageIndex: page }))}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}