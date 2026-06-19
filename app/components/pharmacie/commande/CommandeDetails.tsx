'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { toast } from 'react-hot-toast';
import {
  FaArrowLeft, FaBuilding, FaCalendarAlt, FaDollarSign, FaClipboardList,
  FaEdit, FaTrash, FaCheckCircle, FaTimesCircle, FaTruck, FaInfoCircle
} from 'react-icons/fa';
import { useConfirm } from 'react-use-confirming-dialog';
import Loading from '@/app/ui/Loading';
import { commandeService } from '@/app/services/commandeService';
import { CommandeFournisseur, StatutCommandeFournisseur } from '@/app/types/commande';

const statutStyles: Record<StatutCommandeFournisseur, string> = {
  En_attente: 'bg-amber-50 text-amber-700 border-amber-200',
  Confirmee: 'bg-blue-50 text-blue-700 border-blue-200',
  Expediee: 'bg-purple-50 text-purple-700 border-purple-200',
  Recue_partiellement: 'bg-orange-50 text-orange-700 border-orange-200',
  Recue_completement: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Annulee: 'bg-red-50 text-red-700 border-red-200'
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
    } catch { toast.error('Erreur'); }
  };

  if (loading) return <Loading />;
  if (!commande) return <div className="p-10 text-center text-gray-500">Commande introuvable.</div>;

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-8">
      <button onClick={() => router.back()} className="mb-6 flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-indigo-600 transition">
        <FaArrowLeft /> Retour à la liste
      </button>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {/* Header Moderne */}
        <div className="bg-gradient-to-br from-indigo-600 to-indigo-800 p-8 text-white">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-bold mb-1">Commande #{commande.numeroCommande}</h1>
              <p className="opacity-80 text-sm flex items-center gap-2">
                <FaCalendarAlt /> Créée le {format(new Date(commande.dateCommande), "d MMMM yyyy 'à' HH:mm", { locale: fr })}
              </p>
            </div>
            <span className={`px-4 py-1.5 rounded-full text-sm font-bold border ${statutStyles[commande.statut]}`}>
              {statutLabels[commande.statut]}
            </span>
          </div>
        </div>

        <div className="p-8 space-y-8">
          {/* Grille d'Infos */}
          <div className="grid md:grid-cols-3 gap-6">
            <StatCard title="Fournisseur" value={commande.fournisseurNom} icon={FaBuilding} />
            <StatCard title="Montant Total" value={`$${commande.montantTotal?.toFixed(2)}`} icon={FaDollarSign} />
            <StatCard title="Paiement" value={commande.paiementEffectue ? 'Réglé' : 'En attente'} icon={commande.paiementEffectue ? FaCheckCircle : FaTimesCircle} />
          </div>

          {/* Dates de livraison */}
          <div className="bg-gray-50 p-6 rounded-xl border border-gray-100 grid md:grid-cols-2 gap-6">
            <InfoItem label="Livraison Prévue" value={commande.dateLivraisonPrevue ? format(new Date(commande.dateLivraisonPrevue), 'dd/MM/yyyy') : '-'} icon={FaTruck} />
            <InfoItem label="Livraison Réelle" value={commande.dateLivraisonReelle ? format(new Date(commande.dateLivraisonReelle), 'dd/MM/yyyy') : '-'} icon={FaTruck} />
          </div>

          {/* Table Détails */}
          <section>
            <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-2">
              <FaClipboardList /> Articles commandés
            </h3>
            <div className="border border-gray-100 rounded-xl overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 text-gray-500 uppercase text-xs">
                  <tr>
                    <th className="px-6 py-4 text-left">Médicament</th>
                    <th className="px-6 py-4 text-center">Qté</th>
                    <th className="px-6 py-4 text-center">Reçue</th>
                    <th className="px-6 py-4 text-right">Prix Unit.</th>
                    <th className="px-6 py-4 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {commande.details?.map((d, i) => (
                    <tr key={i} className="hover:bg-gray-50 transition">
                      <td className="px-6 py-4 font-medium text-gray-900">{d.medicamentNom}</td>
                      <td className="px-6 py-4 text-center">{d.quantiteCommandee}</td>
                      <td className="px-6 py-4 text-center">{d.quantiteRecue ?? '-'}</td>
                      <td className="px-6 py-4 text-right">${d.prixUnitaire}</td>
                      <td className="px-6 py-4 text-right font-bold text-indigo-600">${d.totalLigne?.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        {/* Footer Actions */}
        <div className="px-8 py-6 bg-gray-50 flex justify-end gap-3 border-t">
          <button onClick={() => router.push(`/pharmacie/commandes/${id}/modifier`)} className="px-5 py-2.5 bg-white border border-gray-200 rounded-lg font-semibold text-sm hover:bg-gray-50 transition">Modifier</button>
          <button onClick={handleDelete} className="px-5 py-2.5 bg-red-600 text-white rounded-lg font-semibold text-sm hover:bg-red-700 transition">Supprimer</button>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon: Icon }: any) {
  return (
    <div className="p-4 border border-gray-100 rounded-xl bg-white shadow-sm flex items-center gap-4">
      <div className="bg-indigo-50 p-3 rounded-lg text-indigo-500"><Icon /></div>
      <div>
        <p className="text-[10px] uppercase font-bold text-gray-400">{title}</p>
        <p className="font-bold text-gray-800">{value}</p>
      </div>
    </div>
  );
}

function InfoItem({ label, value, icon: Icon }: any) {
  return (
    <div className="flex items-center gap-3">
      <Icon className="text-gray-400" />
      <div>
        <p className="text-[10px] uppercase font-bold text-gray-400">{label}</p>
        <p className="font-medium text-gray-700">{value}</p>
      </div>
    </div>
  );
}