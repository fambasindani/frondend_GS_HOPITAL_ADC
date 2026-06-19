// app/prescriptions/examens/[id]/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { format } from 'date-fns';
import { toast } from 'react-hot-toast';
import { FaPlus, FaTrash, FaEye, FaPrint, FaArrowLeft } from 'react-icons/fa';
import { useConfirm } from 'react-use-confirming-dialog';
import { examenService } from '@/app/services/examenService';
import { prescriptionService } from '@/app/services/prescriptionService';
import Loading from '@/app/ui/Loading';
import Link from 'next/link';
import type { Examen } from '@/app/types/examen';

const statutColors: Record<string, string> = {
  Prescrit: 'bg-yellow-100 text-yellow-800',
  Planifié: 'bg-blue-100 text-blue-800',
  Réalisé: 'bg-green-100 text-green-800',
  Validé: 'bg-indigo-100 text-indigo-800',
  Annulé: 'bg-red-100 text-red-800',
};

export default function PrescriptionExamens() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;
  const prescriptionId = Number(id);

  const confirm = useConfirm();
  const [examens, setExamens] = useState<Examen[]>([]);
  const [prescription, setPrescription] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    if (!id || isNaN(prescriptionId) || prescriptionId <= 0) {
      toast.error('ID de prescription invalide');
      router.push('/prescriptions');
      return;
    }

    setLoading(true);
    try {
      const [examensData, prescriptionData] = await Promise.all([
        examenService.getByPrescription(prescriptionId),
        prescriptionService.getById(prescriptionId),
      ]);
      setExamens(examensData);
      setPrescription(prescriptionData);
    } catch (error) {
      toast.error('Erreur de chargement');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [id]);

  const handleDelete = async (examen: Examen) => {
    const ok = await confirm({
      title: 'Supprimer',
      message: `Supprimer l'examen ${examen.numeroExamen} ?`,
    });
    if (!ok) return;
    try {
      await examenService.delete(examen.idExamen);
      toast.success('Examen supprimé');
      fetchData();
    } catch {
      toast.error('Erreur');
    }
  };

  if (loading) return <Loading size="lg" text="Chargement des examens..." />;
  if (!prescription) return <div className="p-6 text-center">Prescription non trouvée</div>;

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-6xl mx-auto">
        {/* En-tête avec retour */}
        <div className="flex items-center gap-4 mb-6">
          <button
            onClick={() => router.push('/prescriptions')}
            className="flex items-center gap-2 text-gray-600 hover:text-indigo-600"
          >
            <FaArrowLeft /> Retour aux prescriptions
          </button>
          <h1 className="text-2xl font-bold">Examens de la prescription</h1>
        </div>

        {/* Informations de la prescription */}
        <div className="bg-white rounded-lg shadow p-4 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <span className="text-sm text-gray-500">N° prescription</span>
              <p className="font-semibold">{prescription.numeroPrescription}</p>
            </div>
            <div>
              <span className="text-sm text-gray-500">Patient</span>
              <p className="font-semibold">{prescription.patientNom} {prescription.patientPrenom}</p>
            </div>
            <div>
              <span className="text-sm text-gray-500">Médecin</span>
              <p className="font-semibold">Dr. {prescription.medecinNom} {prescription.medecinPrenom}</p>
            </div>
          </div>
        </div>

        {/* Bouton Ajouter */}
        <div className="flex justify-end mb-4">
          <Link
            href={`/examens/nouveau?prescriptionId=${prescriptionId}`}
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-indigo-500"
          >
            <FaPlus /> Ajouter un examen
          </Link>
        </div>

        {/* Tableau des examens */}
        {examens.length === 0 ? (
          <div className="bg-white rounded-lg p-12 text-center shadow">
            <p className="text-gray-500">Aucun examen associé à cette prescription.</p>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">N° Examen</th>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Type</th>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Catégorie</th>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Statut</th>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Date prescription</th>
                    <th className="px-6 py-3 text-center text-xs font-medium uppercase text-gray-500">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {examens.map((ex) => (
                    <tr key={ex.idExamen} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="inline-flex items-center rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-medium text-indigo-800">
                          {ex.numeroExamen}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">{ex.typeExamen}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">{ex.libelleCategorie}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${statutColors[ex.statut] || 'bg-gray-100 text-gray-800'}`}>
                          {ex.statut}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        {format(new Date(ex.datePrescription), 'dd/MM/yyyy')}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center">
                        <div className="flex justify-center gap-2">
                          <button
                            onClick={() => router.push(`/examens/details/${ex.idExamen}`)}
                            className="p-2 bg-gray-100 rounded hover:bg-gray-200"
                            title="Voir détails"
                          >
                            <FaEye />
                          </button>
                          <button
                            onClick={() => router.push(`/examens/${ex.idExamen}/impression`)}
                            className="p-2 bg-green-100 rounded hover:bg-green-200"
                            title="Imprimer"
                          >
                            <FaPrint />
                          </button>
                          <button
                            onClick={() => handleDelete(ex)}
                            className="p-2 bg-red-100 rounded hover:bg-red-200"
                            title="Supprimer"
                          >
                            <FaTrash />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <div className="mt-6">
          <button
            onClick={() => router.push('/prescriptions')}
            className="text-gray-600 hover:text-indigo-600"
          >
            ← Retour aux prescriptions
          </button>
        </div>
      </div>
    </div>
  );
}