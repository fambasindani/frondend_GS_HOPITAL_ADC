'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { toast } from 'react-hot-toast';
import { 
  FaArrowLeft, FaEdit, FaTrash, FaBox, FaCalendarCheck, 
  FaDollarSign, FaTruck, FaInfoCircle, FaClipboardList 
} from 'react-icons/fa';
import { useConfirm } from 'react-use-confirming-dialog';
import Loading from '@/app/ui/Loading';
import { lotService } from '@/app/services/lotService';
import { LotMedicament } from '@/app/types/lot';
import LotFormModal from './LotFormModal';

const statutStyles: Record<string, string> = {
  Disponible: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Rupture: 'bg-red-50 text-red-700 border-red-200',
  Périmé: 'bg-slate-50 text-slate-700 border-slate-200',
  Retiré: 'bg-amber-50 text-amber-700 border-amber-200'
};

export default function LotDetails() {
  const { id } = useParams();
  const router = useRouter();
  const confirm = useConfirm();
  const [lot, setLot] = useState<LotMedicament | null>(null);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  const fetchLot = useCallback(async () => {
    try {
      const data = await lotService.getById(Number(id));
      setLot(data);
    } catch { toast.error('Erreur de chargement'); }
    finally { setLoading(false); }
  }, [id]);

  useEffect(() => { fetchLot(); }, [fetchLot]);

  const handleDelete = async () => {
    const ok = await confirm({ title: 'Supprimer', message: `Supprimer le lot ${lot?.numeroLot} ?` });
    if (!ok) return;
    try {
      await lotService.delete(Number(id));
      toast.success('Lot supprimé');
      router.push('/pharmacie/lots');
    } catch { toast.error('Erreur lors de la suppression'); }
  };

  if (loading) return <Loading />;
  if (!lot) return <div className="p-10 text-center">Lot introuvable</div>;

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-8">
      <button onClick={() => router.back()} className="mb-6 flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-indigo-600 transition">
        <FaArrowLeft /> Retour à la liste
      </button>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-br from-indigo-600 to-violet-700 p-8 text-white">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-bold mb-1">{lot.medicamentNom || 'Médicament'}</h1>
              <p className="opacity-90 flex items-center gap-2 font-mono">
                <FaBox /> Lot #{lot.numeroLot}
              </p>
            </div>
            <span className={`px-4 py-1.5 rounded-full text-xs font-bold border ${statutStyles[lot.statut] || 'bg-gray-50'}`}>
              {lot.statut}
            </span>
          </div>
        </div>

        <div className="p-8 space-y-8">
          {/* Section Informations */}
          <div className="grid md:grid-cols-3 gap-8">
            <InfoGroup title="Logistique" icon={FaTruck}>
              <Detail label="Fournisseur" value={lot.fournisseurNom} />
              <Detail label="Emplacement" value={lot.emplacementStockage} />
              <Detail label="Contrôle Qualité" value={lot.controleQualite ? 'Validé' : 'En attente'} />
            </InfoGroup>

            <InfoGroup title="Traçabilité" icon={FaCalendarCheck}>
              <Detail label="Réception" value={lot.dateReception && format(new Date(lot.dateReception), 'dd/MM/yyyy')} />
              <Detail label="Péremption" value={format(new Date(lot.datePeremption), 'dd/MM/yyyy')} />
              <Detail label="Fabrication" value={lot.dateFabrication && format(new Date(lot.dateFabrication), 'dd/MM/yyyy')} />
            </InfoGroup>

            <InfoGroup title="Gestion Stock" icon={FaDollarSign}>
              <Detail label="Initial" value={lot.quantiteInitial} />
              <Detail label="Restant" value={<span className="font-bold text-indigo-600">{lot.quantiteRestante}</span>} />
              <Detail label="Prix Achat/Vente" value={`$${lot.prixAchatUnitaire} / $${lot.prixVenteUnitaire}`} />
            </InfoGroup>
          </div>

          {lot.notes && (
            <div className="bg-gray-50 p-6 rounded-xl border border-gray-100">
              <h3 className="font-bold text-gray-800 mb-2 flex items-center gap-2"><FaClipboardList /> Notes</h3>
              <p className="text-gray-600 text-sm">{lot.notes}</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-8 py-6 bg-gray-50 flex justify-end gap-3 border-t">
          <button onClick={() => setShowModal(true)} className="px-5 py-2.5 bg-white border border-gray-200 rounded-lg font-semibold text-sm hover:bg-gray-50 transition">Modifier</button>
          <button onClick={handleDelete} className="px-5 py-2.5 bg-red-600 text-white rounded-lg font-semibold text-sm hover:bg-red-700 transition">Supprimer</button>
        </div>
      </div>

      <LotFormModal isOpen={showModal} onClose={() => { setShowModal(false); fetchLot(); }} initialData={lot} />
    </div>
  );
}

function InfoGroup({ title, icon: Icon, children }: any) {
  return (
    <div>
      <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2"><Icon className="text-indigo-500" /> {title}</h3>
      <div className="space-y-3">{children}</div>
    </div>
  );
}

function Detail({ label, value }: any) {
  return <p className="text-sm"><span className="text-gray-500">{label}:</span> <span className="font-medium text-gray-900 ml-2">{value || '-'}</span></p>;
}