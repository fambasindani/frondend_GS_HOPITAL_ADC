// app/prescriptions/soins/[id]/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { format } from 'date-fns';
import { toast } from 'react-hot-toast';
import { FaPlus, FaTrash, FaEdit } from 'react-icons/fa';
import { useConfirm } from 'react-use-confirming-dialog';
import { soinPrescritService } from '@/app/services/soinPrescritService';
import { prescriptionService } from '@/app/services/prescriptionService';
import Loading from '@/app/ui/Loading';
import SoinPrescritFormModal from './SoinPrescritFormModal';
import type { SoinPrescrit } from '@/app/types/soin';
import type { Prescription } from '@/app/types/prescription';

const statutColors: Record<string, string> = {
  Prescrit: 'bg-yellow-100 text-yellow-800',
  EnCours: 'bg-blue-100 text-blue-800',
  Realise: 'bg-green-100 text-green-800',
  Annule: 'bg-red-100 text-red-800',
};

export default function PrescriptionSoins() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;
  const prescriptionId = Number(id);

  const confirm = useConfirm();
  const [soins, setSoins] = useState<SoinPrescrit[]>([]);
  const [prescription, setPrescription] = useState<Prescription | null>(null);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingSoin, setEditingSoin] = useState<SoinPrescrit | null>(null);

  const fetchData = async () => {
    // Validation stricte
    if (!id || isNaN(prescriptionId) || prescriptionId <= 0) {
      toast.error('ID de prescription invalide');
      router.push('/prescriptions');
      return;
    }

    setLoading(true);
    try {
      const [soinsData, prescriptionData] = await Promise.all([
        soinPrescritService.getByPrescription(prescriptionId),
        prescriptionService.getById(prescriptionId),
      ]);
      setSoins(soinsData);
      setPrescription(prescriptionData);
    } catch (error) {
      toast.error('Erreur de chargement');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [id]); // ← dépend de l'ID dynamique

  const handleDelete = async (soin: SoinPrescrit) => {
    const ok = await confirm({
      title: 'Supprimer',
      message: `Supprimer le soin "${soin.description}" ?`,
    });
    if (!ok) return;
    try {
      await soinPrescritService.delete(soin.idSoin);
      toast.success('Soin supprimé');
      fetchData();
    } catch {
      toast.error('Erreur');
    }
  };

  const handleEdit = (soin: SoinPrescrit) => {
    setEditingSoin(soin);
    setModalOpen(true);
  };

  const handleAdd = () => {
    setEditingSoin(null);
    setModalOpen(true);
  };

  const handleModalSuccess = () => {
    setModalOpen(false);
    fetchData();
  };

  if (loading) return <Loading />;
  if (!prescription) return <div className="p-6 text-center">Prescription non trouvée</div>;

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-5xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold">Soins de la prescription</h1>
            <p className="text-gray-500">
              Prescription n° {prescription.numeroPrescription} – {prescription.patientNom} {prescription.patientPrenom}
            </p>
          </div>
          <button
            onClick={handleAdd}
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-indigo-500"
          >
            <FaPlus /> Ajouter un soin
          </button>
        </div>

        {soins.length === 0 ? (
          <div className="bg-white rounded-lg p-12 text-center shadow">Aucun soin associé à cette prescription.</div>
        ) : (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold">Description</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold">Fréquence</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold">Durée</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold">Statut</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold">Date</th>
                  <th className="px-6 py-3 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {soins.map((s) => (
                  <tr key={s.idSoin} className="hover:bg-gray-50">
                    <td className="px-6 py-4">{s.description}</td>
                    <td className="px-6 py-4">{s.frequence || '-'}</td>
                    <td className="px-6 py-4">{s.duree || '-'}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-xs ${statutColors[s.statut]}`}>{s.statut}</span>
                    </td>
                    <td className="px-6 py-4">{format(new Date(s.datePrescription), 'dd/MM/yyyy HH:mm')}</td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex justify-center gap-2">
                        <button onClick={() => handleEdit(s)} className="p-2 bg-blue-100 rounded hover:bg-blue-200"><FaEdit /></button>
                        <button onClick={() => handleDelete(s)} className="p-2 bg-red-100 rounded hover:bg-red-200"><FaTrash /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {modalOpen && (
          <SoinPrescritFormModal
            isOpen={modalOpen}
            onClose={() => setModalOpen(false)}
            onSuccess={handleModalSuccess}
            initialData={editingSoin}
            prescriptionId={prescriptionId}
            patientId={prescription.idPatient}
          />
        )}

        <div className="mt-6">
          <button onClick={() => router.push('/prescriptions')} className="text-gray-600 hover:text-indigo-600">
            ← Retour aux prescriptions
          </button>
        </div>
      </div>
    </div>
  );
}