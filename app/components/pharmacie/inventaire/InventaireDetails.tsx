'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { toast } from 'react-hot-toast';
import { FaArrowLeft, FaCheckCircle, FaInfoCircle, FaTable, FaExclamationTriangle } from 'react-icons/fa';
import { inventaireService } from '@/app/services/inventaireService';
import Loading from '@/app/ui/Loading';
import { useConfirm } from 'react-use-confirming-dialog';

export default function InventaireDetails() {
  const { id } = useParams();
  const router = useRouter();
  const confirm = useConfirm();
  const [inventaire, setInventaire] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    inventaireService.getById(Number(id))
      .then(setInventaire)
      .catch(() => toast.error('Erreur de chargement'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleValider = async () => {
    const ok = await confirm({ title: 'Valider', message: 'Confirmer la validation définitive de cet inventaire ?' });
    if (!ok) return;
    try {
      await inventaireService.valider(Number(id), 1);
      toast.success('Inventaire validé avec succès');
      router.push('/pharmacie/inventaires');
    } catch {
      toast.error('Erreur lors de la validation');
    }
  };

  if (loading) return <Loading />;
  if (!inventaire) return <div className="p-10 text-center">Inventaire introuvable</div>;

  return (
    <div className="p-4 md:p-8 bg-gray-50 min-h-screen">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Navigation */}
        <button onClick={() => router.back()} className="flex items-center gap-2 text-gray-500 hover:text-indigo-600 transition">
          <FaArrowLeft /> Retour à la liste
        </button>

        {/* Header Carte */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-8 py-6 text-white flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold">Inventaire #{inventaire.idInventaire}</h1>
              <p className="text-blue-100">Réalisé le {format(new Date(inventaire.dateInventaire), 'dd/MM/yyyy')} à {format(new Date(inventaire.dateInventaire), 'HH:mm')}</p>
            </div>
            <div className={`px-4 py-1.5 rounded-full text-sm font-semibold ${inventaire.statut === 'Valide' ? 'bg-green-500/20 text-white' : 'bg-yellow-500/20 text-white'}`}>
              {inventaire.statut}
            </div>
          </div>

          {/* Infos rapides */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-6 bg-white border-b">
            {[
              { label: 'Type', value: inventaire.typeInventaire },
              { label: 'Réalisateur', value: inventaire.realisateurNom },
              { label: 'Lignes', value: inventaire.lignes?.length || 0 },
              { label: 'Statut', value: inventaire.statut },
            ].map((stat, i) => (
              <div key={i} className="p-4 bg-gray-50 rounded-xl">
                <p className="text-xs text-gray-500 uppercase font-bold">{stat.label}</p>
                <p className="text-gray-900 font-semibold">{stat.value}</p>
              </div>
            ))}
          </div>

          {/* Tableau des lignes */}
          <div className="p-6">
            <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
              <FaTable className="text-indigo-600" /> Détail des articles
            </h3>
            <div className="overflow-x-auto rounded-xl border border-gray-200">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 text-gray-600">
                  <tr>
                    <th className="px-6 py-3 text-left">Médicament</th>
                    <th className="px-6 py-3 text-left">Lot</th>
                    <th className="px-6 py-3 text-center">Théorique</th>
                    <th className="px-6 py-3 text-center">Réel</th>
                    <th className="px-6 py-3 text-center">Écart</th>
                    <th className="px-6 py-3 text-right">Valeur</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {inventaire.lignes.map((l: any) => (
                    <tr key={l.idLigneInventaire} className="hover:bg-gray-50 transition">
                      <td className="px-6 py-4 font-medium">{l.medicamentNom}</td>
                      <td className="px-6 py-4 text-gray-600">{l.lotNumero}</td>
                      <td className="px-6 py-4 text-center">{l.quantiteTheorique}</td>
                      <td className="px-6 py-4 text-center">{l.quantiteReelle}</td>
                      <td className={`px-6 py-4 text-center font-bold ${l.ecart !== 0 ? 'text-red-600' : 'text-green-600'}`}>
                        {l.ecart > 0 ? '+' : ''}{l.ecart}
                      </td>
                      <td className="px-6 py-4 text-right font-mono">{l.valeurEcart ? `${l.valeurEcart.toFixed(2)} $` : '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Action Footer */}
          {inventaire.statut === 'En_cours' && (
            <div className="p-6 bg-gray-50 border-t flex justify-end gap-4">
              <button onClick={handleValider} className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-indigo-200 transition-all">
                <FaCheckCircle /> Valider l'inventaire
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}