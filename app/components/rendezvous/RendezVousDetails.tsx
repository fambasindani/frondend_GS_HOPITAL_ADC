'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { toast } from 'react-hot-toast';
import {
  FaArrowLeft,
  FaCalendarAlt,
  FaUserMd,
  FaUserInjured,
  FaClipboardList,
  FaBell,
  FaStethoscope,
  FaCheckCircle,
} from 'react-icons/fa';

import Loading from '@/app/ui/Loading';
import { rendezvousService } from '@/app/services/rendezvousService';
import { RendezVous, StatutRendezVous } from '@/app/types/rendezvous';

const statutColors: Record<StatutRendezVous, string> = {
  [StatutRendezVous.Programme]: 'bg-blue-100 text-blue-800',
  [StatutRendezVous.Confirme]: 'bg-green-100 text-green-800',
  [StatutRendezVous.Annule]: 'bg-red-100 text-red-800',
  [StatutRendezVous.Termine]: 'bg-gray-100 text-gray-800',
  [StatutRendezVous.NonPresente]: 'bg-yellow-100 text-yellow-800',
};

export default function RendezVousDetails() {
  const { id } = useParams();
  const router = useRouter();
  const [rdv, setRdv] = useState<RendezVous | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      rendezvousService
        .getById(Number(id))
        .then(setRdv)
        .catch(() => toast.error('Erreur lors du chargement'))
        .finally(() => setLoading(false));
    }
  }, [id]);

  if (loading) return <Loading />;
  if (!rdv) return <div className="p-6 text-center">Rendez-vous non trouvé</div>;

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-4xl mx-auto">
        {/* Bouton retour */}
        <button
          onClick={() => router.back()}
          className="mb-6 flex items-center gap-2 text-gray-600 hover:text-indigo-600 transition"
        >
          <FaArrowLeft /> Retour à la liste
        </button>

        {/* Carte principale */}
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          {/* En-tête */}
          <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-4">
            <h1 className="text-2xl font-bold text-white">
              Rendez-vous du {format(new Date(rdv.dateRdv), 'dd MMMM yyyy', { locale: fr })}
            </h1>
            <p className="text-indigo-100 text-sm">
              {format(new Date(rdv.dateRdv), "HH'h'mm", { locale: fr })}
            </p>
          </div>

          {/* Corps */}
          <div className="p-6 space-y-6">
            {/* Informations générales */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <FaUserInjured className="text-blue-500 text-xl" />
                  <div>
                    <p className="text-sm text-gray-500">Patient</p>
                    <p className="font-semibold">
                      {rdv.patientNom} {rdv.patientPrenom}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <FaUserMd className="text-green-500 text-xl" />
                  <div>
                    <p className="text-sm text-gray-500">Médecin</p>
                    <p className="font-semibold">
                      Dr. {rdv.medecinNom} {rdv.medecinPrenom}
                    </p>
                    {rdv.medecinSpecialite && (
                      <p className="text-xs text-gray-500">{rdv.medecinSpecialite}</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <FaCalendarAlt className="text-purple-500 text-xl" />
                  <div>
                    <p className="text-sm text-gray-500">Date et heure</p>
                    <p className="font-semibold">
                      {format(new Date(rdv.dateRdv), "EEEE d MMMM yyyy 'à' HH'h'mm", { locale: fr })}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <FaClipboardList className="text-orange-500 text-xl" />
                  <div>
                    <p className="text-sm text-gray-500">Durée estimée</p>
                    <p className="font-semibold">{rdv.dureeEstimee || 30} minutes</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Détails supplémentaires */}
            <div className="border-t pt-4 space-y-4">
              <div className="flex items-start gap-3">
                <FaStethoscope className="text-indigo-500 text-xl mt-1" />
                <div>
                  <p className="text-sm text-gray-500">Type de consultation</p>
                  <p>{rdv.typeConsultation || 'Non spécifié'}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <FaClipboardList className="text-gray-500 text-xl mt-1" />
                <div>
                  <p className="text-sm text-gray-500">Motif</p>
                  <p>{rdv.motif || 'Non renseigné'}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <FaClipboardList className="text-gray-500 text-xl mt-1" />
                <div>
                  <p className="text-sm text-gray-500">Notes préliminaires</p>
                  <p>{rdv.notesPreliminaires || 'Aucune note'}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div>
                  <p className="text-sm text-gray-500">Statut</p>
                  <span
                    className={`inline-block mt-1 px-3 py-1 rounded-full text-xs font-semibold ${statutColors[rdv.statut]}`}
                  >
                    {rdv.statut}
                  </span>
                </div>
                {rdv.rappelEnvoye && (
                  <div className="flex items-center gap-2 ml-4">
                    <FaBell className="text-yellow-500" />
                    <span className="text-sm text-gray-600">Rappel envoyé</span>
                  </div>
                )}
              </div>

              {rdv.statut === StatutRendezVous.Annule && rdv.motifAnnulation && (
                <div className="bg-red-50 p-3 rounded-lg">
                  <p className="text-sm text-red-700 font-semibold">Motif d'annulation</p>
                  <p className="text-red-600">{rdv.motifAnnulation}</p>
                  {rdv.dateAnnulation && (
                    <p className="text-xs text-red-500 mt-1">
                      Annulé le {format(new Date(rdv.dateAnnulation), 'dd/MM/yyyy HH:mm')}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="border-t pt-4 flex justify-end gap-3">
              <button
                onClick={() => router.push(`/rendezvous/${rdv.idRdv}/modifier`)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
              >
                Modifier
              </button>
              {rdv.statut !== StatutRendezVous.Annule && (
                <button
                  onClick={() => {
                    // Déclencher le modal d'annulation (vous pouvez l'importer et l'utiliser ici aussi)
                    // Pour simplifier, on redirige vers la liste avec un prompt simple
                    const motif = window.prompt("Motif d'annulation");
                    if (motif) {
                      rendezvousService
                        .annuler(rdv.idRdv, motif)
                        .then(() => {
                          toast.success('Rendez-vous annulé');
                          router.push('/rendezvous');
                        })
                        .catch(() => toast.error('Erreur'));
                    }
                  }}
                  className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition"
                >
                  Annuler
                </button>
              )}
              <button
                onClick={() => router.push('/rendezvous')}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition"
              >
                Retour
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}