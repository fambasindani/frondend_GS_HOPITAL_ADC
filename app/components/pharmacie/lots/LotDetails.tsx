'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { toast } from 'react-hot-toast';
import { FaArrowLeft, FaEdit, FaTrash } from 'react-icons/fa';
import { useConfirm } from 'react-use-confirming-dialog';
import Loading from '@/app/ui/Loading';
import { lotService } from '@/app/services/lotService';
import { LotMedicament, StatutLot } from '@/app/types/lot';
import LotFormModal from './LotFormModal';

const statutColors = {
  Disponible: 'bg-green-100 text-green-800',
  Rupture: 'bg-red-100 text-red-800',
  Périmé: 'bg-gray-100 text-gray-800',
  Retiré: 'bg-yellow-100 text-yellow-800'
};

export default function LotDetails() {
  const { id } = useParams();
  const router = useRouter();
  const confirm = useConfirm();
  const [lot, setLot] = useState<LotMedicament | null>(null);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingLot, setEditingLot] = useState<LotMedicament | null>(null);

  const fetchLot = useCallback(async () => {
    try {
      const data = await lotService.getById(Number(id));
      setLot(data);
    } catch {
      toast.error('Erreur de chargement');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchLot();
  }, [fetchLot]);

  const handleDelete = async () => {
    const ok = await confirm({
      title: 'Supprimer',
      message: `Supprimer le lot ${lot?.numeroLot} ?`
    });
    if (!ok) return;
    try {
      await lotService.delete(Number(id));
      toast.success('Lot supprimé');
      router.push('/pharmacie/lots');
    } catch {
      toast.error('Erreur');
    }
  };

  const handleEdit = () => {
    setEditingLot(lot);
    setShowModal(true);
  };

  const handleModalClose = () => {
    setShowModal(false);
    setEditingLot(null);
    fetchLot(); // recharge après modification
  };

  if (loading) return <Loading />;
  if (!lot) return <div className="p-6 text-center">Lot non trouvé</div>;

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center gap-4 mb-6">
          <button onClick={() => router.back()} className="flex items-center gap-2 text-gray-600 hover:text-indigo-600">
            <FaArrowLeft /> Retour
          </button>
          <h1 className="text-2xl font-bold">Lot {lot.numeroLot}</h1>
        </div>

        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-4">
            <div className="flex justify-between items-start">
              <div>
                <h2 className="text-white text-xl font-semibold">{lot.medicamentNom || `Médicament ID ${lot.idMedicament}`}</h2>
                <p className="text-indigo-100 text-sm">Numéro de lot : {lot.numeroLot}</p>
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-semibold ${statutColors[lot.statut]}`}>
                {lot.statut}
              </span>
            </div>
          </div>

          <div className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div><strong>Médicament :</strong> {lot.medicamentNom || `ID ${lot.idMedicament}`}</div>
              <div><strong>Numéro de lot :</strong> {lot.numeroLot}</div>
              <div><strong>Fournisseur :</strong> {lot.fournisseurNom || '-'}</div>
              <div><strong>Statut :</strong> {lot.statut}</div>
              <div><strong>Date de fabrication :</strong> {lot.dateFabrication ? format(new Date(lot.dateFabrication), 'dd/MM/yyyy HH:mm') : '-'}</div>
              <div><strong>Date de péremption :</strong> {format(new Date(lot.datePeremption), 'dd/MM/yyyy HH:mm')}</div>
              <div><strong>Quantité initiale :</strong> {lot.quantiteInitial}</div>
              <div><strong>Quantité restante :</strong> {lot.quantiteRestante}</div>
              <div><strong>Prix d'achat unitaire ($) :</strong> {lot.prixAchatUnitaire ? `${lot.prixAchatUnitaire}` : '-'}</div>
              <div><strong>Prix de vente unitaire ($) :</strong> {lot.prixVenteUnitaire ? `${lot.prixVenteUnitaire}` : '-'}</div>
              <div><strong>Emplacement stockage :</strong> {lot.emplacementStockage || '-'}</div>
              <div><strong>Date réception :</strong> {lot.dateReception ? format(new Date(lot.dateReception), 'dd/MM/yyyy HH:mm') : '-'}</div>
              <div><strong>Bon commande :</strong> {lot.bonCommande || '-'}</div>
              <div><strong>Facture fournisseur :</strong> {lot.factureFournisseur || '-'}</div>
              <div><strong>Contrôle qualité :</strong> {lot.controleQualite ? 'Oui' : 'Non'}</div>
            </div>

            {lot.notes && (
              <div className="border-t pt-4">
                <h3 className="text-lg font-semibold">Notes</h3>
                <p>{lot.notes}</p>
              </div>
            )}

            <div className="border-t pt-4 flex justify-end gap-3">
              <button onClick={handleEdit} className="px-4 py-2 bg-blue-600 text-white rounded-lg flex items-center gap-2">
                <FaEdit /> Modifier
              </button>
              <button onClick={handleDelete} className="px-4 py-2 bg-red-600 text-white rounded-lg flex items-center gap-2">
                <FaTrash /> Supprimer
              </button>
            </div>
          </div>
        </div>
      </div>

      <LotFormModal
        isOpen={showModal}
        onClose={handleModalClose}
        onSuccess={handleModalClose}
        initialData={editingLot}
      />
    </div>
  );
}