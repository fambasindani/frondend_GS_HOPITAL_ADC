// app/hospitalisations/[id]/constantes/page.tsx
'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { toast } from 'react-hot-toast';
import { FaPlus, FaEdit, FaTrash, FaArrowLeft } from 'react-icons/fa';
import { useConfirm } from 'react-use-confirming-dialog';
import Pagination from '@/app/ui/Pagination';
import Loading from '@/app/ui/Loading';
import { constanteService } from '@/app/services/constanteService';
import { hospitalisationService } from '@/app/services/hospitalisationService';
import { Constante } from '@/app/types/constante';
import ConstanteFormModal from '../../common/ConstanteFormModal';

export default function ConstantesList() {
  const { id } = useParams();      // maintenant id est défini
  const router = useRouter();
  const confirm = useConfirm();

  const hospitalisationId = typeof id === 'string' ? parseInt(id, 10) : NaN;

  const [pagedData, setPagedData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [hospitalisation, setHospitalisation] = useState<any>(null);
  const [showModal, setShowModal] = useState(false);
  const [editingConstante, setEditingConstante] = useState<Constante | null>(null);
  const [pagination, setPagination] = useState({ pageIndex: 1, pageSize: 10 });
  const [reloadTrigger, setReloadTrigger] = useState(0);

  const fetchData = useCallback(async () => {
    if (isNaN(hospitalisationId)) {
      toast.error('ID d\'hospitalisation invalide');
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const [constantes, hosp] = await Promise.all([
        constanteService.getByHospitalisation(hospitalisationId, pagination.pageIndex, pagination.pageSize),
        hospitalisationService.getById(hospitalisationId)
      ]);
      setPagedData(constantes);
      setHospitalisation(hosp);
    } catch (error) {
      console.error(error);
      toast.error('Erreur de chargement');
    } finally {
      setLoading(false);
    }
  }, [hospitalisationId, pagination.pageIndex, pagination.pageSize]);

  useEffect(() => {
    fetchData();
  }, [fetchData, reloadTrigger]);

  const handleDelete = async (constante: Constante) => {
    const ok = await confirm({
      title: 'Supprimer',
      message: `Supprimer la constante du ${format(new Date(constante.dateMesure), 'dd/MM/yyyy HH:mm')} ?`
    });
    if (!ok) return;
    try {
      await constanteService.delete(constante.idConstante);
      toast.success('Constante supprimée');
      setReloadTrigger(prev => prev + 1);
    } catch {
      toast.error('Erreur');
    }
  };

  const handleEdit = (c: Constante) => {
    setEditingConstante(c);
    setShowModal(true);
  };

  const handleAdd = () => {
    setEditingConstante(null);
    setShowModal(true);
  };

  const handleModalClose = () => {
    setShowModal(false);
    setEditingConstante(null);
    setReloadTrigger(prev => prev + 1);
  };

  if (loading) return <Loading />;
  if (!hospitalisation) return <div className="p-6 text-center">Hospitalisation non trouvée</div>;

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-6xl mx-auto">
        <div className="mb-6 flex items-center gap-4">
          <button onClick={() => router.back()} className="flex items-center gap-2 text-gray-600 hover:text-indigo-600">
            <FaArrowLeft /> Retour
          </button>
          <div>
            <h1 className="text-2xl font-bold">Constantes vitales</h1>
            <p className="text-gray-500">
              Hospitalisation {hospitalisation.numeroAdmission} - {hospitalisation.patientNom} {hospitalisation.patientPrenom}
            </p>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">Mesures des constantes</h2>
            <button onClick={handleAdd} className="bg-indigo-600 text-white px-4 py-2 rounded-lg flex items-center gap-2">
              <FaPlus /> Nouvelle mesure
            </button>
          </div>
        </div>

        {pagedData?.items?.length === 0 ? (
          <div className="bg-white p-10 text-center rounded">Aucune mesure enregistrée</div>
        ) : (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase">Date/heure</th>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase">Température</th>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase">Pouls</th>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase">Tension</th>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase">SpO₂</th>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase">Douleur</th>
                    <th className="px-6 py-3 text-center text-xs font-medium uppercase">Actions</th>
                </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {pagedData.items.map((c: Constante) => (
                    <tr key={c.idConstante} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        {format(new Date(c.dateMesure), 'dd/MM/yyyy HH:mm')}
                      </td>
                      <td className="px-6 py-4 text-sm">{c.temperature ? `${c.temperature} °C` : '-'}</td>
                      <td className="px-6 py-4 text-sm">{c.pouls ? `${c.pouls} bpm` : '-'}</td>
                      <td className="px-6 py-4 text-sm">
                        {c.pressionSystolique && c.pressionDiastolique ? `${c.pressionSystolique}/${c.pressionDiastolique}` : '-'}
                      </td>
                      <td className="px-6 py-4 text-sm">{c.saturation ? `${c.saturation} %` : '-'}</td>
                      <td className="px-6 py-4 text-sm">{c.douleurEchelle ? `${c.douleurEchelle}/10` : '-'}</td>
                      <td className="px-6 py-4 text-center">
                        <div className="flex justify-center gap-2">
                          <button onClick={() => handleEdit(c)} className="p-1.5 bg-blue-100 rounded hover:bg-blue-200">
                            <FaEdit />
                          </button>
                          <button onClick={() => handleDelete(c)} className="p-1.5 bg-red-100 rounded hover:bg-red-200">
                            <FaTrash />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {pagedData?.totalPages > 1 && (
              <div className="p-4 border-t">
                <Pagination
                  pageIndex={pagedData.pageIndex}
                  totalPages={pagedData.totalPages}
                  onPageChange={(page) => setPagination(prev => ({ ...prev, pageIndex: page }))}
                />
              </div>
            )}
          </div>
        )}
      </div>

      <ConstanteFormModal
        isOpen={showModal}
        onClose={handleModalClose}
        onSuccess={handleModalClose}
        idHospitalisation={hospitalisationId}
        initialData={editingConstante}
      />
    </div>
  );
}