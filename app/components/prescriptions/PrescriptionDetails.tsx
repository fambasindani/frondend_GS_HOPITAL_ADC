'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { toast } from 'react-hot-toast';
import {
  FaArrowLeft, FaUserMd, FaUserInjured, FaCalendarAlt, FaClipboardList,
  FaStethoscope, FaPrescriptionBottle, FaFlask, FaBandAid, FaEdit,
  FaTrash, FaBan, FaCheckCircle, FaTimesCircle, FaClock
} from 'react-icons/fa';
import { useConfirm } from 'react-use-confirming-dialog';

import Loading from '@/app/ui/Loading';
import { prescriptionService } from '@/app/services/prescriptionService';
import { Prescription, TypePrescription, StatutPrescription } from '@/app/types/prescription';

const statutStyles: Record<StatutPrescription, string> = {
  Active: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Terminée: 'bg-blue-50 text-blue-700 border-blue-200',
  Annulée: 'bg-red-50 text-red-700 border-red-200',
  En_attente: 'bg-amber-50 text-amber-700 border-amber-200'
};

const typeIcons: Record<TypePrescription, JSX.Element> = {
  [TypePrescription.Medicament]: <FaPrescriptionBottle />,
  [TypePrescription.Examen]: <FaFlask />,
  [TypePrescription.Soin]: <FaBandAid />,
  [TypePrescription.Regime]: <FaClipboardList />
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

  if (loading) return <Loading />;
  if (!prescription) return <div className="p-10 text-center text-gray-500">Prescription introuvable.</div>;

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-8">
      <button onClick={() => router.back()} className="mb-6 flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-indigo-600 transition">
        <FaArrowLeft /> Retour à la liste
      </button>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {/* Header Moderne */}
        <div className="bg-gradient-to-br from-indigo-600 to-indigo-800 p-8 text-white">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-bold mb-1">Prescription #{prescription.numeroPrescription}</h1>
              <p className="opacity-80 flex items-center gap-2 text-sm">
                <FaClock /> {format(new Date(prescription.datePrescription), "d MMMM yyyy 'à' HH:mm", { locale: fr })}
              </p>
            </div>
            <span className={`px-4 py-1.5 rounded-full text-sm font-bold border ${statutStyles[prescription.statut]}`}>
              {prescription.statut.replace('_', ' ')}
            </span>
          </div>
        </div>

        {/* Corps de page */}
        <div className="p-8 space-y-8">
          {/* Grille d'infos */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <InfoItem icon={FaUserInjured} label="Patient" value={`${prescription.patientNom} ${prescription.patientPrenom}`} />
            <InfoItem icon={FaUserMd} label="Médecin" value={`Dr. ${prescription.medecinNom}`} />
            <InfoItem icon={FaStethoscope} label="Type" value={prescription.typePrescription} iconComponent={typeIcons[prescription.typePrescription]} />
          </div>

          {/* Description & Notes */}
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-gray-50 p-5 rounded-xl">
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Description</h3>
              <p className="text-gray-700">{prescription.description}</p>
            </div>
            <div className="bg-gray-50 p-5 rounded-xl">
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Instructions</h3>
              <p className="text-gray-700">{prescription.instructions || 'Aucune instruction particulière.'}</p>
            </div>
          </div>

          {/* Table Médicaments */}
          {prescription.typePrescription === TypePrescription.Medicament && (
            <div className="border border-gray-100 rounded-xl overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 text-gray-500 uppercase text-xs">
                  <tr>
                    <th className="px-6 py-4 text-left">Médicament</th>
                    <th className="px-6 py-4">Posologie</th>
                    <th className="px-6 py-4">Durée</th>
                    <th className="px-6 py-4">Qté</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {prescription.prescriptionsMedicaments?.map((med) => (
                    <tr key={med.idPrescriptionMed} className="hover:bg-gray-50 transition">
                      <td className="px-6 py-4 font-medium text-gray-900">{med.medicamentNom}</td>
                      <td className="px-6 py-4 text-center">{med.posologie}</td>
                      <td className="px-6 py-4 text-center">{med.dureeTraitement}</td>
                      <td className="px-6 py-4 text-center font-bold">{med.quantitePrescrite}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-8 py-6 bg-gray-50 flex flex-wrap gap-3 justify-end border-t border-gray-100">
          <button onClick={() => router.push(`/prescriptions/${id}/modifier`)} className="px-5 py-2.5 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition flex items-center gap-2 text-sm font-semibold">
            <FaEdit /> Modifier
          </button>
          <button onClick={() => {/* Logique */}} className="px-5 py-2.5 bg-red-600 text-white rounded-lg hover:bg-red-700 transition flex items-center gap-2 text-sm font-semibold">
            <FaTrash /> Supprimer
          </button>
        </div>
      </div>
    </div>
  );
}

// Composant utilitaire pour les infos
function InfoItem({ icon: Icon, label, value, iconComponent }: any) {
  return (
    <div className="flex items-start gap-3">
      <div className="text-indigo-500 bg-indigo-50 p-2 rounded-lg">{iconComponent || <Icon />}</div>
      <div>
        <p className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">{label}</p>
        <p className="font-semibold text-gray-800">{value}</p>
      </div>
    </div>
  );
}