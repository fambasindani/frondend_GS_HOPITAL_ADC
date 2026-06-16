'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import {
  FaEdit,
  FaTrash,
  FaEye,
  FaFilter,
  FaUserMd,
  FaUserInjured,
  FaPlus,
  FaBan,
} from 'react-icons/fa';

import { useConfirm } from 'react-use-confirming-dialog';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

import Pagination from '@/app/ui/Pagination';
import Loading from '@/app/ui/Loading';

import { rendezvousService } from '@/app/services/rendezvousService';
import { RendezVous, StatutRendezVous } from '@/app/types/rendezvous';

import RendezVousFormModal from './RendezVousFormModal';
import { AnnulationModal } from './AnnulationModal'; // <-- import

const statutColors: Record<StatutRendezVous, string> = {
  [StatutRendezVous.Programme]: 'bg-blue-100 text-blue-800',
  [StatutRendezVous.Confirme]: 'bg-green-100 text-green-800',
  [StatutRendezVous.Annule]: 'bg-red-100 text-red-800',
  [StatutRendezVous.Termine]: 'bg-gray-100 text-gray-800',
  [StatutRendezVous.NonPresente]: 'bg-yellow-100 text-yellow-800',
};

export default function RendezVousList() {
  const router = useRouter();
  const confirm = useConfirm();

  const [pagedData, setPagedData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const [filterStatut, setFilterStatut] = useState('');
  const [searchPatient, setSearchPatient] = useState('');

  const [showFilters, setShowFilters] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingRdv, setEditingRdv] = useState<RendezVous | null>(null);

  // États pour l'annulation
  const [showAnnulationModal, setShowAnnulationModal] = useState(false);
  const [annulationRdv, setAnnulationRdv] = useState<RendezVous | null>(null);
  const [motifAnnulation, setMotifAnnulation] = useState('');

  const [pagination, setPagination] = useState({
    pageIndex: 1,
    pageSize: 10,
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      let data;
      if (filterStatut) {
        data = await rendezvousService.getByStatut(
          filterStatut as StatutRendezVous,
          pagination.pageIndex,
          pagination.pageSize
        );
      } else {
        data = await rendezvousService.getAll(
          pagination.pageIndex,
          pagination.pageSize
        );
      }
      setPagedData(data);
    } catch (error) {
      toast.error('Erreur lors du chargement');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [pagination.pageIndex, pagination.pageSize, filterStatut]);

  // Suppression
  const handleDelete = async (rdv: RendezVous) => {
    const ok = await confirm({
      title: 'Suppression',
      message: `Supprimer le rendez-vous du ${format(
        new Date(rdv.dateRdv),
        'dd/MM/yyyy HH:mm'
      )} ?`,
    });
    if (!ok) return;
    try {
      await rendezvousService.delete(rdv.idRdv);
      toast.success('Rendez-vous supprimé');
      fetchData();
    } catch {
      toast.error('Erreur lors de la suppression');
    }
  };

  // Annulation
  const openAnnulationModal = (rdv: RendezVous) => {
    setAnnulationRdv(rdv);
    setMotifAnnulation('');
    setShowAnnulationModal(true);
  };

  const closeAnnulationModal = () => {
    setShowAnnulationModal(false);
    setAnnulationRdv(null);
    setMotifAnnulation('');
  };

  const confirmAnnulation = async () => {
    if (!motifAnnulation.trim()) {
      toast.error('Veuillez saisir un motif');
      return;
    }
    if (!annulationRdv) return;
    try {
      await rendezvousService.annuler(annulationRdv.idRdv, motifAnnulation);
      toast.success('Rendez-vous annulé');
      closeAnnulationModal();
      fetchData();
    } catch {
      toast.error("Erreur lors de l'annulation");
    }
  };

  // Modification
  const handleEdit = (rdv: RendezVous) => {
    setEditingRdv(rdv);
    setShowModal(true);
  };

  // Création
  const handleAdd = () => {
    setEditingRdv(null);
    setShowModal(true);
  };

  const handleModalClose = () => {
    setShowModal(false);
    setEditingRdv(null);
    fetchData();
  };

  if (loading) return <Loading />;

  return (
    <div className="space-y-6 p-6 bg-gray-50 min-h-screen">
      {/* HEADER */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex flex-col md:flex-row justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">
              Gestion des rendez-vous
            </h2>
            <p className="text-sm text-gray-500">
              {pagedData?.totalCount || 0} rendez-vous
            </p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 border px-4 py-2 rounded-lg hover:bg-gray-50"
            >
              <FaFilter /> Filtres
            </button>
            <button
              onClick={handleAdd}
              className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700"
            >
              <FaPlus /> Nouveau rendez-vous
            </button>
          </div>
        </div>

        {/* FILTRES */}
        {showFilters && (
          <div className="mt-5 border-t pt-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <select
                value={filterStatut}
                onChange={(e) => setFilterStatut(e.target.value)}
                className="border rounded-lg p-2"
              >
                <option value="">Tous les statuts</option>
                {Object.values(StatutRendezVous).map((statut) => (
                  <option key={statut} value={statut}>
                    {statut}
                  </option>
                ))}
              </select>
              <input
                type="text"
                placeholder="Rechercher un patient..."
                value={searchPatient}
                onChange={(e) => setSearchPatient(e.target.value)}
                className="border rounded-lg p-2"
              />
            </div>
          </div>
        )}
      </div>

      {/* TABLEAU */}
      {pagedData?.items?.length === 0 ? (
        <div className="bg-white rounded-lg shadow-sm p-10 text-center">
          Aucun rendez-vous trouvé
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold">Date</th>
                <th className="px-6 py-3 text-left text-xs font-semibold">Patient</th>
                <th className="px-6 py-3 text-left text-xs font-semibold">Médecin</th>
                <th className="px-6 py-3 text-left text-xs font-semibold">Motif</th>
                <th className="px-6 py-3 text-left text-xs font-semibold">Statut</th>
                <th className="px-6 py-3 text-center text-xs font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {pagedData?.items?.map((rdv: RendezVous) => (
                <tr key={rdv.idRdv} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    {format(new Date(rdv.dateRdv), 'dd/MM/yyyy HH:mm', { locale: fr })}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <FaUserInjured className="inline mr-2 text-blue-500" />
                    {rdv.patientNom} {rdv.patientPrenom}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <FaUserMd className="inline mr-2 text-green-500" />
                    {rdv.medecinNom} {rdv.medecinPrenom}
                  </td>
                  <td className="px-6 py-4">{rdv.motif || '-'}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-semibold ${statutColors[rdv.statut]}`}
                    >
                      {rdv.statut}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex justify-center gap-2">
                      {/* Détails */}
                      <button
                        onClick={() => router.push(`/rendezvous/${rdv.idRdv}`)}
                        className="p-2 bg-gray-100 rounded hover:bg-gray-200"
                        title="Détails"
                      >
                        <FaEye />
                      </button>
                      {/* Modifier */}
                      <button
                        onClick={() => handleEdit(rdv)}
                        className="p-2 bg-blue-100 rounded hover:bg-blue-200"
                        title="Modifier"
                      >
                        <FaEdit />
                      </button>
                      {/* Annuler */}
                      {rdv.statut !== StatutRendezVous.Annule && (
                        <button
                          onClick={() => openAnnulationModal(rdv)}
                          className="p-2 bg-orange-100 rounded hover:bg-orange-200"
                          title="Annuler"
                        >
                          <FaBan />
                        </button>
                      )}
                      {/* Supprimer */}
                      <button
                        onClick={() => handleDelete(rdv)}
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

          {pagedData?.totalPages > 1 && (
            <Pagination
              pageIndex={pagedData.pageIndex}
              totalPages={pagedData.totalPages}
              onPageChange={(page) =>
                setPagination((prev) => ({ ...prev, pageIndex: page }))
              }
            />
          )}
        </div>
      )}

      {/* Modal de formulaire (création/édition) */}
      <RendezVousFormModal
        isOpen={showModal}
        onClose={handleModalClose}
        onSuccess={fetchData}
        initialData={editingRdv}
      />

      {/* Modal d'annulation réutilisable */}
      <AnnulationModal
        isOpen={showAnnulationModal}
        rendezVous={annulationRdv}
        motif={motifAnnulation}
        onMotifChange={setMotifAnnulation}
        onConfirm={confirmAnnulation}
        onCancel={closeAnnulationModal}
      />
    </div>
  );
}