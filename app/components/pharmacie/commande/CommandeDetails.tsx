'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { toast } from 'react-hot-toast';
import {
  FaArrowLeft,
  FaBuilding,
  FaCalendarAlt,
  FaDollarSign,
  FaClipboardList,
  FaEdit,
  FaTrash,
  FaCheckCircle,
  FaTimesCircle
} from 'react-icons/fa';
import { useConfirm } from 'react-use-confirming-dialog';
import Loading from '@/app/ui/Loading';
import { commandeService } from '@/app/services/commandeService';
import { CommandeFournisseur, StatutCommandeFournisseur } from '@/app/types/commande';

const statutColors: Record<StatutCommandeFournisseur, string> = {
  En_attente: 'bg-yellow-100 text-yellow-800',
  Confirmee: 'bg-blue-100 text-blue-800',
  Expediee: 'bg-purple-100 text-purple-800',
  Recue_partiellement: 'bg-orange-100 text-orange-800',
  Recue_completement: 'bg-green-100 text-green-800',
  Annulee: 'bg-red-100 text-red-800'
};

const statutLabels: Record<StatutCommandeFournisseur, string> = {
  En_attente: 'En attente',
  Confirmee: 'Confirmée',
  Expediee: 'Expédiée',
  Recue_partiellement: 'Reçue partiellement',
  Recue_completement: 'Reçue complètement',
  Annulee: 'Annulée'
};

export default function CommandeDetails() {
  const { id } = useParams();
  const router = useRouter();
  const confirm = useConfirm();
  const [commande, setCommande] = useState<CommandeFournisseur | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      commandeService.getById(Number(id))
        .then(setCommande)
        .catch(() => toast.error('Erreur de chargement'))
        .finally(() => setLoading(false));
    }
  }, [id]);

  const handleDelete = async () => {
    if (!commande) return;
    const ok = await confirm({ title: 'Supprimer', message: `Supprimer la commande ${commande.numeroCommande} ?` });
    if (!ok) return;
    try {
      await commandeService.delete(commande.idCommande);
      toast.success('Commande supprimée');
      router.push('/pharmacie/commandes');
    } catch {
      toast.error('Erreur');
    }
  };

  if (loading) return <Loading />;
  if (!commande) return <div className="p-6 text-center">Commande non trouvée</div>;

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center gap-4 mb-6">
          <button onClick={() => router.back()} className="flex items-center gap-2 text-gray-600 hover:text-indigo-600">
            <FaArrowLeft /> Retour à la liste
          </button>
          <h1 className="text-2xl font-bold text-gray-800">Commande {commande.numeroCommande}</h1>
        </div>

        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-4">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-indigo-100 text-sm">Date de création</p>
                <p className="text-white font-semibold">{format(new Date(commande.dateCommande), "dd MMMM yyyy 'à' HH:mm", { locale: fr })}</p>
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-semibold ${statutColors[commande.statut]}`}>
                {statutLabels[commande.statut]}
              </span>
            </div>
          </div>

          <div className="p-6 space-y-6">
            {/* Infos générales */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <FaBuilding className="text-indigo-500" />
                  <div>
                    <p className="text-sm text-gray-500">Fournisseur</p>
                    <p className="font-semibold">{commande.fournisseurNom || '-'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <FaCalendarAlt className="text-indigo-500" />
                  <div>
                    <p className="text-sm text-gray-500">Livraison prévue</p>
                    <p>{commande.dateLivraisonPrevue ? format(new Date(commande.dateLivraisonPrevue), 'dd/MM/yyyy HH:mm') : '-'}</p>
                  </div>
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <FaCalendarAlt className="text-orange-500" />
                  <div>
                    <p className="text-sm text-gray-500">Livraison réelle</p>
                    <p>{commande.dateLivraisonReelle ? format(new Date(commande.dateLivraisonReelle), 'dd/MM/yyyy HH:mm') : '-'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <FaDollarSign className="text-green-500" />
                  <div>
                    <p className="text-sm text-gray-500">Montant total</p>
                    <p className="font-semibold text-lg">${commande.montantTotal?.toFixed(2) || '0.00'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {commande.paiementEffectue ? <FaCheckCircle className="text-green-500" /> : <FaTimesCircle className="text-red-500" />}
                  <div>
                    <p className="text-sm text-gray-500">Paiement effectué</p>
                    <p>{commande.paiementEffectue ? 'Oui' : 'Non'}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Mode de paiement */}
            {commande.modePaiement && (
              <div className="border-t pt-4">
                <p className="text-sm text-gray-500">Mode de paiement</p>
                <p className="font-medium">{commande.modePaiement}</p>
              </div>
            )}

            {/* Détail des médicaments */}
            {commande.details && commande.details.length > 0 && (
              <div className="border-t pt-4">
                <h3 className="text-lg font-semibold flex items-center gap-2 mb-3">
                  <FaClipboardList /> Médicaments commandés
                </h3>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200 text-sm">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-2 text-left">Médicament</th>
                        <th className="px-4 py-2 text-left">Qté commandée</th>
                        <th className="px-4 py-2 text-left">Qté reçue</th>
                        <th className="px-4 py-2 text-left">Prix unit. ($)</th>
                        <th className="px-4 py-2 text-left">Remise</th>
                        <th className="px-4 py-2 text-left">Total ($)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {commande.details.map((d, idx) => (
                        <tr key={idx}>
                          <td className="px-4 py-2">{d.medicamentNom || `ID ${d.idMedicament}`}</td>
                          <td className="px-4 py-2">{d.quantiteCommandee}</td>
                          <td className="px-4 py-2">{d.quantiteRecue ?? '-'}</td>
                          <td className="px-4 py-2">{d.prixUnitaire}</td>
                          <td className="px-4 py-2">{d.remise ? `${d.remise}%` : '-'}</td>
                          <td className="px-4 py-2">${d.totalLigne?.toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Notes */}
            {commande.notes && (
              <div className="border-t pt-4">
                <p className="text-sm text-gray-500">Notes</p>
                <p className="italic text-gray-700">{commande.notes}</p>
              </div>
            )}

            {/* Boutons actions */}
            <div className="border-t pt-4 flex justify-end gap-3">
              <button
                onClick={() => router.push(`/pharmacie/commandes/${commande.idCommande}/modifier`)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg flex items-center gap-2"
              >
                <FaEdit /> Modifier
              </button>
              <button
                onClick={handleDelete}
                className="px-4 py-2 bg-red-600 text-white rounded-lg flex items-center gap-2"
              >
                <FaTrash /> Supprimer
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}