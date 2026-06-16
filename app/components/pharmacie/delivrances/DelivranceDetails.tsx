'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { toast } from 'react-hot-toast';
import { FaArrowLeft, FaPills, FaUser, FaUserMd, FaCalendarAlt, FaFileAlt, FaTrash, FaPrint } from 'react-icons/fa';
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
    const ok = await confirm({
      title: 'Supprimer',
      message: `Supprimer la délivrance n°${delivrance?.idDelivrance} ?`
    });
    if (!ok) return;
    try {
      await delivranceService.delete(Number(id));
      toast.success('Délivrance supprimée');
      router.push('/pharmacie/delivrances');
    } catch (error) {
      toast.error('Erreur');
    }
  };

  const handlePrintOrdonnance = () => {
    if (delivrance?.idPrescriptionMed) {
      setShowOrdonnanceModal(true);
    } else {
      toast.error('Aucune ordonnance associée');
    }
  };

  if (loading) return <Loading />;
  if (!delivrance) return <div className="p-6 text-center">Délivrance non trouvée</div>;

  const totalMutuelle = delivrance.details.reduce((sum, d) => sum + (d.priseEnChargeMutuelle || 0), 0);
  const totalReste = delivrance.details.reduce((sum, d) => sum + (d.resteACharge || 0), 0);
  const totalMontant = delivrance.details.reduce((sum, d) => sum + (d.montantLigne || 0), 0);

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center gap-4 mb-6">
          <button onClick={() => router.back()} className="flex items-center gap-2 text-gray-600 hover:text-indigo-600">
            <FaArrowLeft /> Retour
          </button>
          <h1 className="text-2xl font-bold">Délivrance n°{delivrance.idDelivrance}</h1>
        </div>

        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-4">
            <div className="flex justify-between items-start">
              <div>
                <h2 className="text-white text-xl font-semibold">
                  {delivrance.numeroOrdonnance || 'Sans numéro d\'ordonnance'}
                </h2>
                <p className="text-indigo-100 text-sm">{motifLabels[delivrance.motifDelivrance]}</p>
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-semibold ${delivrance.signatureElectronique ? 'bg-green-200 text-green-800' : 'bg-gray-200 text-gray-700'}`}>
                {delivrance.signatureElectronique ? 'Signée' : 'Non signée'}
              </span>
            </div>
          </div>

          <div className="p-6 space-y-6">
            {/* Informations principales */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div><strong><FaUser className="inline mr-1" /> Patient :</strong> {delivrance.patientNom} (ID {delivrance.idPatient})</div>
              <div><strong><FaUserMd className="inline mr-1" /> Médecin :</strong> {delivrance.medecinNom || '-'}</div>
              <div><strong><FaUserMd className="inline mr-1" /> Pharmacien :</strong> {delivrance.pharmacienNom}</div>
              <div><strong><FaCalendarAlt className="inline mr-1" /> Date :</strong> {format(new Date(delivrance.dateDelivrance), 'dd/MM/yyyy à HH:mm', { locale: fr })}</div>
              <div><strong>Observations :</strong> {delivrance.observations || '-'}</div>
              {delivrance.idPrescriptionMed && (
                <div>
                  <strong><FaFileAlt className="inline mr-1" /> Prescription associée :</strong> ID {delivrance.idPrescriptionMed}
                  <button onClick={handlePrintOrdonnance} className="ml-2 text-sm bg-green-100 text-green-700 px-2 py-1 rounded flex items-center gap-1">
                    <FaPrint size={12} /> Voir ordonnance
                  </button>
                </div>
              )}
            </div>

            {/* Tableau des médicaments délivrés */}
            <div className="border-t pt-4">
              <h3 className="text-lg font-semibold flex items-center gap-2"><FaPills /> Médicaments délivrés</h3>
              <div className="overflow-x-auto mt-2">
                <table className="min-w-full divide-y divide-gray-200 text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-2 text-left">Médicament</th>
                      <th className="px-4 py-2 text-left">Lot</th>
                      <th className="px-4 py-2 text-right">Qté</th>
                      <th className="px-4 py-2 text-right">Prix unit.</th>
                      <th className="px-4 py-2 text-right">Mutuelle</th>
                      <th className="px-4 py-2 text-right">Reste à charge</th>
                      <th className="px-4 py-2 text-right">Montant</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {delivrance.details.map(d => (
                      <tr key={d.idDetailDelivrance} className="hover:bg-gray-50">
                        <td className="px-4 py-2">{d.medicamentNom} (ID {d.idMedicament})</td>
                        <td className="px-4 py-2">{d.lotNumero} (ID {d.idLot})</td>
                        <td className="px-4 py-2 text-right">{d.quantiteDelivree}</td>
                        <td className="px-4 py-2 text-right">${d.prixUnitaire.toFixed(2)}</td>
                        <td className="px-4 py-2 text-right">${d.priseEnChargeMutuelle.toFixed(2)}</td>
                        <td className="px-4 py-2 text-right">${d.resteACharge.toFixed(2)}</td>
                        <td className="px-4 py-2 text-right">${d.montantLigne.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="bg-gray-100 font-semibold">
                    <tr>
                      <td colSpan={4} className="px-4 py-2 text-right">Totaux :</td>
                      <td className="px-4 py-2 text-right">${totalMutuelle.toFixed(2)}</td>
                      <td className="px-4 py-2 text-right">${totalReste.toFixed(2)}</td>
                      <td className="px-4 py-2 text-right">${totalMontant.toFixed(2)}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>

            {/* Date de création */}
            <div className="border-t pt-4 text-sm text-gray-500">
              Créé le {format(new Date(delivrance.dateDelivrance), 'dd/MM/yyyy à HH:mm')}
            </div>

            {/* Boutons actions */}
            <div className="border-t pt-4 flex justify-end gap-3">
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

      {/* Modal d’ordonnance */}
      {showOrdonnanceModal && (
        <OrdonnanceModal
          isOpen={showOrdonnanceModal}
          prescriptionId={delivrance.idPrescriptionMed}
          onClose={() => setShowOrdonnanceModal(false)}
        />
      )}
    </div>
  );
}