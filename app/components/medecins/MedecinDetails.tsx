// components/medecins/MedecinDetails.tsx
'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import { FaArrowLeft, FaBuilding, FaGraduationCap, FaIdCard, FaUserMd } from 'react-icons/fa';
import { medecinService } from '@/app/services/medecinService';
import type { MedecinDetails } from '@/app/types/medecin';

const API_URL = process.env.NEXT_PUBLIC_API_URL;
const BASE_URL = API_URL?.replace('/api', '') || 'http://localhost:7034';

// Helpers
const getImageUrl = (photo?: string | null): string | null => {
  if (!photo) return null;
  if (photo.startsWith('http') || photo.startsWith('blob:')) return photo;
  if (photo.startsWith('/uploads')) return `${BASE_URL}${photo}`;
  return photo;
};

const getDisponibiliteColor = (d?: string) => {
  switch (d) {
    case 'Disponible':
      return 'bg-green-100 text-green-800';
    case 'En congé':
      return 'bg-amber-100 text-amber-800';
    case 'Absent':
      return 'bg-red-100 text-red-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

const MedecinDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [medecin, setMedecin] = useState<MedecinDetails | null>(null);
  const [activeTab, setActiveTab] = useState<'infos' | 'rdv'>('infos');

  useEffect(() => {
    const loadMedecin = async () => {
      if (!id) return;
      setLoading(true);
      try {
        const data = await medecinService.getDetails(Number(id));
        setMedecin(data);
      } catch (err) {
        console.error(err);
        toast.error('Erreur lors du chargement du médecin');
        router.push('/medecins');
      } finally {
        setLoading(false);
      }
    };
    loadMedecin();
  }, [id, router]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-gray-500">Chargement des données...</p>
      </div>
    );
  }

  if (!medecin) return null;

  const p = medecin.informationsPersonnelles;
  const pr = medecin.informationsProfessionnelles;
  const stats = medecin.statistiques;

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <button
          onClick={() => router.push('/medecins')}
          className="flex items-center gap-2 bg-white border border-gray-200 px-4 py-2 rounded-xl text-gray-700 hover:bg-indigo-50 hover:text-indigo-600 transition"
        >
          <FaArrowLeft size={14} /> Retour
        </button>
        <h1 className="text-xl md:text-2xl font-bold text-gray-800">👨‍⚕️ Détails du médecin</h1>
      </div>

      {/* Carte profil */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-8">
        <div className="p-6">
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Photo */}
            <div className="flex justify-center lg:block">
              <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-gray-100 bg-indigo-50 flex items-center justify-center">
                {p?.photo ? (
                  <img
                    src={getImageUrl(p.photo) ?? ''}
                    alt={`${p.prenom} ${p.nom}`}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <FaUserMd className="text-4xl text-indigo-500" />
                )}
              </div>
            </div>

            {/* Infos principales */}
            <div className="flex-1">
              <h2 className="text-2xl font-bold text-gray-800">
                Dr. {p?.prenom} {p?.nom}
              </h2>
              <div className="inline-flex items-center gap-2 mt-1 mb-3 bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full text-sm font-medium">
                <FaBuilding size={12} /> {pr?.specialite}
              </div>
              <div className="flex flex-wrap gap-2">
                <span className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm flex items-center gap-1">
                  <FaIdCard size={12} /> {p?.matricule}
                </span>
                {pr?.qualification && (
                  <span className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm flex items-center gap-1">
                    <FaGraduationCap size={12} /> {pr?.qualification}
                  </span>
                )}
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${getDisponibiliteColor(pr?.disponibilite)}`}>
                  {pr?.disponibilite}
                </span>
              </div>
            </div>

            {/* Stats rapides */}
            <div className="bg-gray-50 rounded-xl p-4 flex justify-around gap-4 text-center">
              <div>
                <div className="text-2xl font-bold text-indigo-600">{stats?.totalConsultations ?? 0}</div>
                <div className="text-xs text-gray-500 uppercase">Consultations</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-indigo-600">{stats?.totalRendezVous ?? 0}</div>
                <div className="text-xs text-gray-500 uppercase">RDV</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-indigo-600">{stats?.rendezVousAVenir ?? 0}</div>
                <div className="text-xs text-gray-500 uppercase">À venir</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Onglets */}
      <div className="flex gap-2 border-b border-gray-200 mb-6">
        <button
          onClick={() => setActiveTab('infos')}
          className={`px-4 py-2 font-medium rounded-t-lg transition ${
            activeTab === 'infos'
              ? 'bg-indigo-600 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          Informations
        </button>
        <button
          onClick={() => setActiveTab('rdv')}
          className={`px-4 py-2 font-medium rounded-t-lg transition ${
            activeTab === 'rdv'
              ? 'bg-indigo-600 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          Rendez-vous
        </button>
      </div>

      {/* Contenu des onglets */}
      {activeTab === 'infos' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Informations personnelles */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="bg-gray-50 px-6 py-3 border-b font-semibold text-gray-800">
              Informations personnelles
            </div>
            <div className="p-4 space-y-2">
              <p><span className="font-medium">Nom :</span> {p?.nom}</p>
              <p><span className="font-medium">Prénom :</span> {p?.prenom}</p>
              <p><span className="font-medium">Email :</span> {p?.email || '-'}</p>
              <p><span className="font-medium">Téléphone :</span> {p?.telephone || '-'}</p>
              <p><span className="font-medium">Adresse :</span> {p?.adresse || '-'}</p>
            </div>
          </div>

          {/* Informations professionnelles */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="bg-gray-50 px-6 py-3 border-b font-semibold text-gray-800">
              Informations professionnelles
            </div>
            <div className="p-4 space-y-2">
              <p><span className="font-medium">Spécialité :</span> {pr?.specialite}</p>
              <p><span className="font-medium">Diplôme :</span> {pr?.diplome || '-'}</p>
              <p><span className="font-medium">Qualification :</span> {pr?.qualification || '-'}</p>
              <p><span className="font-medium">Salaire :</span> {pr?.salaire ? `${pr.salaire} €` : '-'}</p>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'rdv' && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Patient</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Statut</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 bg-white">
                {medecin.rendezVousAVenir?.length ? (
                  medecin.rendezVousAVenir.map((r) => (
                    <tr key={r.idRdv} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                        {new Date(r.dateRdv).toLocaleString('fr-FR')}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{r.patient}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-800">
                          {r.statut}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={3} className="px-6 py-8 text-center text-gray-500">
                      Aucun rendez-vous
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default MedecinDetails;