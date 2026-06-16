'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { toast } from 'react-hot-toast';
import { FaEye, FaEdit, FaTrash, FaBan, FaPrint } from 'react-icons/fa';
import { useConfirm } from 'react-use-confirming-dialog';
import Pagination from '@/app/ui/Pagination';
import Loading from '@/app/ui/Loading';
import { prescriptionService } from '@/app/services/prescriptionService';
import { Prescription, StatutPrescription, TypePrescription } from '@/app/types/prescription';
import OrdonnanceModal from './OrdonnanceModal';

const statutColors: Record<StatutPrescription, string> = {
  Active: 'bg-green-100 text-green-800',
  Terminée: 'bg-gray-100 text-gray-800',
  Annulée: 'bg-red-100 text-red-800',
  'En attente': 'bg-yellow-100 text-yellow-800'
};

export default function PrescriptionsMedicaments() {
  const router = useRouter();
  const confirm = useConfirm();
  const [pagedData, setPagedData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ pageIndex: 1, pageSize: 10 });
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedPrescriptionId, setSelectedPrescriptionId] = useState<number | null>(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const data = await prescriptionService.getByType(TypePrescription.Medicament, pagination.pageIndex, pagination.pageSize);
      setPagedData(data);
    } catch (error) {
      toast.error('Erreur de chargement');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [pagination.pageIndex]);

  const handleDelete = async (p: Prescription) => {
    const ok = await confirm({ title: 'Supprimer', message: `Supprimer la prescription ${p.numeroPrescription} ?` });
    if (!ok) return;
    await prescriptionService.delete(p.idPrescription);
    toast.success('Supprimée');
    fetchData();
  };

  const handleAnnuler = async (p: Prescription) => {
    const motif = window.prompt('Motif d\'annulation');
    if (!motif) return;
    await prescriptionService.annuler(p.idPrescription, motif);
    toast.success('Annulée');
    fetchData();
  };

  const handlePrintOrdonnance = (id: number) => {
    setSelectedPrescriptionId(id);
    setModalOpen(true);
  };

  if (loading) return <Loading />;

  return (
    <div className="space-y-6 p-6 bg-gray-50 min-h-screen">
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold">Prescriptions médicaments</h2>
            <p className="text-sm text-gray-500">{pagedData?.totalCount || 0} prescriptions</p>
          </div>
          <button onClick={() => router.push('/prescriptions/nouveau?type=Medicament')} className="bg-indigo-600 text-white px-4 py-2 rounded-lg">
            Nouvelle prescription médicament
          </button>
        </div>
      </div>

      {pagedData?.items?.length === 0 ? (
        <div className="bg-white p-10 text-center rounded">Aucune prescription médicament</div>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold">N°</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold">Patient</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold">Médecin</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold">Description</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold">Statut</th>
                  <th className="px-6 py-3 text-center text-xs font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {pagedData.items.map((p: Prescription) => (
                  <tr key={p.idPrescription} className="hover:bg-gray-50">
                    <td className="px-6 py-4 font-mono text-sm">{p.numeroPrescription}</td>
                    <td className="px-6 py-4">{format(new Date(p.datePrescription), 'dd/MM/yyyy HH:mm')}</td>
                    <td className="px-6 py-4">{p.patientNom} {p.patientPrenom}</td>
                    <td className="px-6 py-4">Dr. {p.medecinNom} {p.medecinPrenom}</td>
                    <td className="px-6 py-4 max-w-xs truncate">{p.description}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-xs ${statutColors[p.statut]}`}>{p.statut}</span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex justify-center gap-2">
                        <button onClick={() => router.push(`/prescriptions/${p.idPrescription}`)} className="p-2 bg-gray-100 rounded"><FaEye /></button>
                        <button onClick={() => router.push(`/prescriptions/${p.idPrescription}/modifier`)} className="p-2 bg-blue-100 rounded"><FaEdit /></button>
                        <button onClick={() => handlePrintOrdonnance(p.idPrescription)} className="p-2 bg-green-100 rounded"><FaPrint /></button>
                        {p.statut !== 'Annulée' && (
                          <button onClick={() => handleAnnuler(p)} className="p-2 bg-orange-100 rounded"><FaBan /></button>
                        )}
                        <button onClick={() => handleDelete(p)} className="p-2 bg-red-100 rounded"><FaTrash /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {pagedData.totalPages > 1 && (
            <Pagination pageIndex={pagedData.pageIndex} totalPages={pagedData.totalPages} onPageChange={p => setPagination(prev => ({...prev, pageIndex: p}))} />
          )}
        </div>
      )}

      <OrdonnanceModal
        isOpen={modalOpen}
        prescriptionId={selectedPrescriptionId}
        onClose={() => setModalOpen(false)}
      />
    </div>
  );
}