'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { toast } from 'react-hot-toast';
import { FaArrowLeft, FaPills, FaFlask, FaClipboardList, FaEuroSign, FaBoxes, FaEdit, FaTrash } from 'react-icons/fa';
import { useConfirm } from 'react-use-confirming-dialog';
import Loading from '@/app/ui/Loading';
import { medicamentService } from '@/app/services/medicamentService';
import { Medicament } from '@/app/types/medicament';

export default function MedicamentDetails() {
  const { id } = useParams();
  const router = useRouter();
  const confirm = useConfirm();
  const [medicament, setMedicament] = useState<Medicament | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      medicamentService.getById(Number(id))
        .then(setMedicament)
        .catch(() => toast.error('Erreur de chargement'))
        .finally(() => setLoading(false));
    }
  }, [id]);

  const handleDelete = async () => {
    const ok = await confirm({
      title: 'Supprimer',
      message: `Supprimer le médicament "${medicament?.nomCommercial}" ?`
    });
    if (!ok) return;
    try {
      await medicamentService.delete(Number(id));
      toast.success('Médicament supprimé');
      router.push('/pharmacie/medicaments');
    } catch (error) {
      toast.error('Erreur');
    }
  };

  if (loading) return <Loading />;
  if (!medicament) return <div className="p-6 text-center">Médicament non trouvé</div>;

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center gap-4 mb-6">
          <button onClick={() => router.back()} className="flex items-center gap-2 text-gray-600 hover:text-indigo-600">
            <FaArrowLeft /> Retour
          </button>
          <h1 className="text-2xl font-bold">{medicament.nomCommercial}</h1>
        </div>

        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-4">
            <div className="flex justify-between items-start">
              <div>
                <h2 className="text-white text-xl font-semibold">Code CIP : {medicament.codeCip}</h2>
                {medicament.codeCis && <p className="text-indigo-100 text-sm">CIS : {medicament.codeCis}</p>}
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-semibold ${medicament.actif ? 'bg-green-200 text-green-800' : 'bg-red-200 text-red-800'}`}>
                {medicament.actif ? 'Actif' : 'Inactif'}
              </span>
            </div>
          </div>

          <div className="p-6 space-y-6">
            {/* Généralités */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div><strong>Nom commercial :</strong> {medicament.nomCommercial}</div>
              <div><strong>Dénomination commune :</strong> {medicament.denominationCommune || '-'}</div>
              <div><strong>Forme pharmaceutique :</strong> {medicament.formePharmaceutique || '-'}</div>
              <div><strong>Dosage :</strong> {medicament.dosage || '-'}</div>
              <div><strong>Présentation :</strong> {medicament.presentation || '-'}</div>
              <div><strong>Voie d'administration :</strong> {medicament.voieAdministration || '-'}</div>
              <div><strong>Catégorie :</strong> {medicament.nomCategorie || (medicament.idCategorie ? `ID: ${medicament.idCategorie}` : '-')}</div>
              <div><strong>Laboratoire :</strong> {medicament.laboratoire || '-'}</div>
            </div>

            {/* Composition */}
            {(medicament.substanceActive || medicament.excipients) && (
              <div className="border-t pt-4">
                <h3 className="text-lg font-semibold flex items-center gap-2"><FaFlask /> Composition</h3>
                {medicament.substanceActive && <div><strong>Substance active :</strong> {medicament.substanceActive}</div>}
                {medicament.excipients && <div><strong>Excipients :</strong> {medicament.excipients}</div>}
              </div>
            )}

            {/* Informations médicales */}
            {(medicament.indications || medicament.contreIndications || medicament.effetsSecondaires || medicament.precautionsEmploi) && (
              <div className="border-t pt-4">
                <h3 className="text-lg font-semibold flex items-center gap-2"><FaClipboardList /> Informations médicales</h3>
                <div className="grid grid-cols-1 gap-2">
                  {medicament.indications && <div><strong>Indications :</strong> {medicament.indications}</div>}
                  {medicament.contreIndications && <div><strong>Contre-indications :</strong> {medicament.contreIndications}</div>}
                  {medicament.effetsSecondaires && <div><strong>Effets secondaires :</strong> {medicament.effetsSecondaires}</div>}
                  {medicament.precautionsEmploi && <div><strong>Précautions :</strong> {medicament.precautionsEmploi}</div>}
                </div>
              </div>
            )}

            {/* Conservation */}
            {(medicament.conservationConditions || medicament.temperatureConservation || medicament.dureeConservationMois) && (
              <div className="border-t pt-4">
                <h3 className="text-lg font-semibold">Conservation</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  <div><strong>Conditions :</strong> {medicament.conservationConditions || '-'}</div>
                  <div><strong>Température :</strong> {medicament.temperatureConservation || '-'}</div>
                  <div><strong>Durée (mois) :</strong> {medicament.dureeConservationMois || '-'}</div>
                </div>
              </div>
            )}

            {/* Réglementation et prix */}
            <div className="border-t pt-4">
              <h3 className="text-lg font-semibold flex items-center gap-2"><FaEuroSign /> Réglementation & Prix</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                <div><strong>Prescription obligatoire :</strong> {medicament.prescriptionObligatoire ? 'Oui' : 'Non'}</div>
                <div><strong>Liste psychotrope :</strong> {medicament.listePsychotrope ? 'Oui' : 'Non'}</div>
                <div><strong>Générique :</strong> {medicament.generique ? 'Oui' : 'Non'}</div>
                <div><strong>Prix d'achat :</strong> {medicament.prixAchat ? `$${medicament.prixAchat}` : '-'}</div>
                <div><strong>Prix de vente :</strong> {medicament.prixVente ? `$${medicament.prixVente}` : '-'}</div>
                <div><strong>Taux remboursement :</strong> {medicament.tauxRemboursement ? `${medicament.tauxRemboursement}%` : '-'}</div>
              </div>
            </div>

            {/* Stock */}
            <div className="border-t pt-4">
              <h3 className="text-lg font-semibold flex items-center gap-2"><FaBoxes /> Stock</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                <div><strong>Stock minimum :</strong> {medicament.stockMinimum}</div>
                <div><strong>Stock maximum :</strong> {medicament.stockMaximum}</div>
                <div><strong>Alerte péremption :</strong> {medicament.datePeremptionAlerte} jours</div>
              </div>
            </div>

            {/* Date création */}
            <div className="border-t pt-4 text-sm text-gray-500">
              Créé le {format(new Date(medicament.dateCreation), 'dd/MM/yyyy à HH:mm')}
            </div>

            {/* Boutons actions */}
            <div className="border-t pt-4 flex justify-end gap-3">
              <button onClick={() => router.push(`/pharmacie/medicaments/${medicament.idMedicament}/modifier`)} className="px-4 py-2 bg-blue-600 text-white rounded-lg flex items-center gap-2">
                <FaEdit /> Modifier
              </button>
              <button onClick={handleDelete} className="px-4 py-2 bg-red-600 text-white rounded-lg flex items-center gap-2">
                <FaTrash /> Supprimer
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}