'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { toast } from 'react-hot-toast';
import { 
  FaArrowLeft, FaPills, FaUser, FaUserMd, FaCalendarAlt, 
  FaFileAlt, FaTrash, FaPrint, FaCheckCircle, FaTimesCircle 
} from 'react-icons/fa';
import { useConfirm } from 'react-use-confirming-dialog';
import Loading from '@/app/ui/Loading';
import { delivranceService } from '@/app/services/delivranceService';
import { DelivranceResponse } from '@/app/types/delivrance';
import OrdonnanceModal from '../../prescriptions/OrdonnanceModal';

const motifLabels: Record<string, string> = {
  SUR_ORDONNANCE: 'Sur ordonnance',
  URGENCE: 'Urgence',
  GRATUITE: 'Gratuite'
};

export default function DelivranceDetails() {
  const { id } = useParams();
  const router = useRouter();
  const confirm = useConfirm();
  const [delivrance, setDelivrance] = useState<DelivranceResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [showOrdonnanceModal, setShowOrdonnanceModal] = useState(false);

  useEffect(() => {
    if (id) {
      delivranceService.getById(Number(id))
        .then(setDelivrance)
        .catch(() => toast.error('Erreur de chargement'))
        .finally(() => setLoading(false));
    }
  }, [id]);

  const handleDelete = async () => {
    const ok = await confirm({ title: 'Supprimer', message: `Supprimer la délivrance n°${delivrance?.idDelivrance} ?` });
    if (!ok) return;
    try {
      await delivranceService.delete(Number(id));
      toast.success('Délivrance supprimée');
      router.push('/pharmacie/delivrances');
    } catch { toast.error('Erreur'); }
  };

  if (loading) return <Loading />;
  if (!delivrance) return <div className="p-10 text-center text-gray-500">Délivrance introuvable.</div>;

  const totalMutuelle = delivrance.details.reduce((sum, d) => sum + (d.priseEnChargeMutuelle || 0), 0);
  const totalReste = delivrance.details.reduce((sum, d) => sum + (d.resteACharge || 0), 0);
  const totalMontant = delivrance.details.reduce((sum, d) => sum + (d.montantLigne || 0), 0);

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-8">
      <button onClick={() => router.back()} className="mb-6 flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-indigo-600">
        <FaArrowLeft /> Retour à la liste
      </button>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-br from-indigo-600 to-purple-700 p-8 text-white">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-bold">Délivrance #{delivrance.idDelivrance}</h1>
              <p className="opacity-90 mt-1 flex items-center gap-2">
                <FaFileAlt /> {delivrance.numeroOrdonnance || 'Sans numéro d\'ordonnance'}
              </p>
            </div>
            <div className="flex flex-col items-end gap-2">
              <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${delivrance.signatureElectronique ? 'bg-green-500/20 text-green-100' : 'bg-gray-500/20 text-gray-100'}`}>
                {delivrance.signatureElectronique ? 'Signée' : 'Non signée'}
              </span>
              <span className="text-sm font-medium">{motifLabels[delivrance.motifDelivrance]}</span>
            </div>
          </div>
        </div>

        <div className="p-8 space-y-8">
          {/* Grille Infos */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <InfoBox title="Patient" value={delivrance.patientNom} icon={FaUser} />
            <InfoBox title="Médecin" value={delivrance.medecinNom || '-'} icon={FaUserMd} />
            <InfoBox title="Pharmacien" value={delivrance.pharmacienNom} icon={FaUserMd} />
            <InfoBox title="Date" value={format(new Date(delivrance.dateDelivrance), 'dd/MM/yyyy')} icon={FaCalendarAlt} />
          </div>

          {/* Table Médicaments */}
          <section>
            <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-2">
              <FaPills /> Médicaments délivrés
            </h3>
            <div className="border border-gray-100 rounded-xl overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 text-gray-500 uppercase text-xs">
                  <tr>
                    <th className="px-6 py-4 text-left">Médicament</th>
                    <th className="px-6 py-4 text-center">Qté</th>
                    <th className="px-6 py-4 text-right">Mutuelle</th>
                    <th className="px-6 py-4 text-right">Reste à charge</th>
                    <th className="px-6 py-4 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {delivrance.details.map(d => (
                    <tr key={d.idDetailDelivrance} className="hover:bg-gray-50">
                      <td className="px-6 py-4 font-medium text-gray-900">{d.medicamentNom}</td>
                      <td className="px-6 py-4 text-center">{d.quantiteDelivree}</td>
                      <td className="px-6 py-4 text-right">${d.priseEnChargeMutuelle.toFixed(2)}</td>
                      <td className="px-6 py-4 text-right">${d.resteACharge.toFixed(2)}</td>
                      <td className="px-6 py-4 text-right font-bold text-indigo-600">${d.montantLigne.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="bg-gray-50 font-bold">
                  <tr>
                    <td colSpan={2} className="px-6 py-4 text-right">Totaux</td>
                    <td className="px-6 py-4 text-right">${totalMutuelle.toFixed(2)}</td>
                    <td className="px-6 py-4 text-right">${totalReste.toFixed(2)}</td>
                    <td className="px-6 py-4 text-right">${totalMontant.toFixed(2)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </section>

          {/* Actions bas */}
          <div className="flex items-center justify-between border-t pt-8">
            <button 
              onClick={() => setShowOrdonnanceModal(true)} 
              disabled={!delivrance.idPrescriptionMed}
              className="flex items-center gap-2 text-indigo-600 font-semibold hover:underline disabled:opacity-50"
            >
              <FaPrint /> {delivrance.idPrescriptionMed ? "Imprimer l'ordonnance" : "Aucune ordonnance"}
            </button>
            <button onClick={handleDelete} className="px-5 py-2.5 bg-red-600 text-white rounded-lg text-sm font-semibold hover:bg-red-700 flex items-center gap-2">
              <FaTrash /> Supprimer
            </button>
          </div>
        </div>
      </div>

      {showOrdonnanceModal && (
        <OrdonnanceModal
          isOpen={showOrdonnanceModal}
          prescriptionId={delivrance.idPrescriptionMed!}
          onClose={() => setShowOrdonnanceModal(false)}
        />
      )}
    </div>
  );
}

function InfoBox({ title, value, icon: Icon }: any) {
  return (
    <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
      <p className="text-[10px] uppercase font-bold text-gray-400 mb-1 flex items-center gap-2">
        <Icon /> {title}
      </p>
      <p className="font-semibold text-gray-800">{value}</p>
    </div>
  );
}