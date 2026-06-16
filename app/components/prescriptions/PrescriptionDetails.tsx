'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { toast } from 'react-hot-toast';
import {
  FaArrowLeft,
  FaUserMd,
  FaUserInjured,
  FaCalendarAlt,
  FaClipboardList,
  FaStethoscope,
  FaPrescriptionBottle,
  FaFlask,
  FaBandAid,
  FaEdit,
  FaTrash,
  FaBan,
  FaCheckCircle,
  FaTimesCircle
} from 'react-icons/fa';
import { useConfirm } from 'react-use-confirming-dialog';

import Loading from '@/app/ui/Loading';
import { prescriptionService } from '@/app/services/prescriptionService';
import { Prescription, TypePrescription, StatutPrescription } from '@/app/types/prescription';

const statutColors: Record<StatutPrescription, string> = {
  Active: 'bg-green-100 text-green-800',
  Terminée: 'bg-blue-100 text-blue-800',
  Annulée: 'bg-red-100 text-red-800',
  En_attente: 'bg-yellow-100 text-yellow-800'
};

const typeIcons = {
  [TypePrescription.Medicament]: <FaPrescriptionBottle className="text-indigo-500" />,
  [TypePrescription.Examen]: <FaFlask className="text-purple-500" />,
  [TypePrescription.Soin]: <FaBandAid className="text-pink-500" />,
  [TypePrescription.Regime]: <FaClipboardList className="text-green-500" />
};

export default function PrescriptionDetails() {
  const { id } = useParams();
  const router = useRouter();
  const confirm = useConfirm();
  const [prescription, setPrescription] = useState<Prescription | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      prescriptionService.getById(Number(id))
        .then(setPrescription)
        .catch(() => toast.error('Erreur de chargement'))
        .finally(() => setLoading(false));
    }
  }, [id]);

  const handleDelete = async () => {
    const ok = await confirm({
      title: 'Supprimer la prescription',
      message: `Supprimer la prescription ${prescription?.numeroPrescription} ?`
    });
    if (!ok) return;
    try {
      await prescriptionService.delete(Number(id));
      toast.success('Prescription supprimée');
      router.push('/prescriptions');
    } catch {
      toast.error('Erreur lors de la suppression');
    }
  };

  const handleAnnuler = async () => {
    const motif = window.prompt('Motif de l\'annulation');
    if (!motif) return;
    try {
      await prescriptionService.annuler(Number(id), motif);
      toast.success('Prescription annulée');
      // Recharger les données
      const updated = await prescriptionService.getById(Number(id));
      setPrescription(updated);
    } catch {
      toast.error('Erreur lors de l\'annulation');
    }
  };

  if (loading) return <Loading />;
  if (!prescription) return <div className="p-6 text-center">Prescription non trouvée</div>;

  const isAnnulee = prescription.statut === StatutPrescription.Annulée;

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-4xl mx-auto">
        {/* Bouton retour */}
        <button
          onClick={() => router.back()}
          className="mb-6 flex items-center gap-2 text-gray-600 hover:text-indigo-600"
        >
          <FaArrowLeft /> Retour à la liste
        </button>

        {/* Carte principale */}
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          {/* En-tête */}
          <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-4">
            <div className="flex justify-between items-start">
              <div>
                <h1 className="text-2xl font-bold text-white">
                  Prescription {prescription.numeroPrescription}
                </h1>
                <p className="text-indigo-100 text-sm">
                  du {format(new Date(prescription.datePrescription), 'dd MMMM yyyy à HH:mm', { locale: fr })}
                </p>
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-semibold ${statutColors[prescription.statut]}`}>
                {prescription.statut}
              </span>
            </div>
          </div>

          {/* Corps */}
          <div className="p-6 space-y-6">
            {/* Patient, médecin, type */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="flex items-center gap-3">
                <FaUserInjured className="text-blue-500 text-xl" />
                <div>
                  <p className="text-sm text-gray-500">Patient</p>
                  <p className="font-semibold">
                    {prescription.patientNom} {prescription.patientPrenom}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <FaUserMd className="text-green-500 text-xl" />
                <div>
                  <p className="text-sm text-gray-500">Médecin prescripteur</p>
                  <p className="font-semibold">
                    Dr. {prescription.medecinNom} {prescription.medecinPrenom}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                {typeIcons[prescription.typePrescription]}
                <div>
                  <p className="text-sm text-gray-500">Type</p>
                  <p className="font-semibold">{prescription.typePrescription}</p>
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="border-t pt-4 space-y-4">
              <div>
                <p className="text-sm text-gray-500 flex items-center gap-2">
                  <FaClipboardList /> Description
                </p>
                <p className="mt-1">{prescription.description}</p>
              </div>
              {prescription.instructions && (
                <div>
                  <p className="text-sm text-gray-500">Instructions</p>
                  <p>{prescription.instructions}</p>
                </div>
              )}
            </div>

            {/* Dates et statut */}
            <div className="border-t pt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-500">Date de prescription</p>
                <p className="font-medium">{format(new Date(prescription.datePrescription), 'dd/MM/yyyy HH:mm')}</p>
              </div>
              {prescription.dateDebut && (
                <div>
                  <p className="text-sm text-gray-500">Date de début</p>
                  <p className="font-medium">{format(new Date(prescription.dateDebut), 'dd/MM/yyyy')}</p>
                </div>
              )}
              {prescription.dateFin && (
                <div>
                  <p className="text-sm text-gray-500">Date de fin</p>
                  <p className="font-medium">{format(new Date(prescription.dateFin), 'dd/MM/yyyy')}</p>
                </div>
              )}
              <div className="flex items-center gap-2">
                <p className="text-sm text-gray-500">Urgente :</p>
                {prescription.urgente ? (
                  <span className="flex items-center text-red-600"><FaCheckCircle className="mr-1" /> Oui</span>
                ) : (
                  <span className="flex items-center text-gray-500"><FaTimesCircle className="mr-1" /> Non</span>
                )}
              </div>
            </div>

            {/* Liste des médicaments (si type = Medicament) */}
            {prescription.typePrescription === TypePrescription.Medicament && prescription.prescriptionsMedicaments && prescription.prescriptionsMedicaments.length > 0 && (
              <div className="border-t pt-4">
                <h3 className="text-lg font-semibold flex items-center gap-2 mb-3">
                  <FaPrescriptionBottle /> Médicaments prescrits
                </h3>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200 text-sm">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-2 text-left">Médicament</th>
                        <th className="px-4 py-2 text-left">Posologie</th>
                        <th className="px-4 py-2 text-left">Durée</th>
                        <th className="px-4 py-2 text-left">Quantité</th>
                        <th className="px-4 py-2 text-left">Instructions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {prescription.prescriptionsMedicaments.map(med => (
                        <tr key={med.idPrescriptionMed}>
                          <td className="px-4 py-2">{med.medicamentNom || `ID ${med.idMedicament}`}</td>
                          <td className="px-4 py-2">{med.posologie}</td>
                          <td className="px-4 py-2">{med.dureeTraitement || '-'}</td>
                          <td className="px-4 py-2">{med.quantitePrescrite}</td>
                          <td className="px-4 py-2">{med.instructions || '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Notes complémentaires */}
            {prescription.notesComplementaires && (
              <div className="border-t pt-4">
                <p className="text-sm text-gray-500">Notes complémentaires</p>
                <p className="italic text-gray-700">{prescription.notesComplementaires}</p>
              </div>
            )}

            {/* Boutons actions */}
            <div className="border-t pt-4 flex justify-end gap-3">
              <button
                onClick={() => router.push(`/prescriptions/${prescription.idPrescription}/modifier`)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
              >
                <FaEdit /> Modifier
              </button>
              {!isAnnulee && (
                <button
                  onClick={handleAnnuler}
                  className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 flex items-center gap-2"
                >
                  <FaBan /> Annuler
                </button>
              )}
              <button
                onClick={handleDelete}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 flex items-center gap-2"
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