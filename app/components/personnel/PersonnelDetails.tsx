'use client';
import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import { FaArrowLeft, FaEdit, FaEnvelope, FaPhone, FaMapMarkerAlt, FaBriefcase, FaCalendarAlt, FaIdCard } from 'react-icons/fa';
import { personnelService } from '@/app/services/personnelService';
import type { PersonnelResponse } from '@/app/types/personnel';
import { GenreLabels, TypeContratLabels } from '@/app/types/personnel';
import Loading from '@/app/ui/Loading';

const PersonnelDetails = () => {
  const { id } = useParams();
  const router = useRouter();
  const [personnel, setPersonnel] = useState<PersonnelResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    personnelService.getById(Number(id))
      .then(setPersonnel)
      .catch(() => toast.error('Erreur de chargement'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Loading />;
  if (!personnel) return <div className="p-6">Personnel non trouvé</div>;

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="flex items-center gap-4 mb-6">
        <button onClick={() => router.back()} className="text-gray-600 hover:text-indigo-600">
          <FaArrowLeft /> Retour
        </button>
        <h1 className="text-2xl font-bold">Fiche du personnel</h1>
        <button
          onClick={() => router.push(`/personnel/${id}/modifier`)}
          className="ml-auto bg-indigo-600 text-white px-4 py-2 rounded-md flex items-center gap-2"
        >
          <FaEdit /> Modifier
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="bg-gradient-to-r from-indigo-50 to-purple-50 px-6 py-4 border-b">
          <div className="flex items-center gap-4">
            {personnel.photo && <img src={personnel.photo} alt="photo" className="w-20 h-20 rounded-full object-cover" />}
            <div>
              <h2 className="text-xl font-semibold">{personnel.nom} {personnel.prenom}</h2>
              <p className="text-gray-600">{personnel.fonction} • {personnel.service || 'Service non précisé'}</p>
              <p className="text-sm text-gray-500">Matricule: {personnel.matricule}</p>
            </div>
          </div>
        </div>
        <div className="p-6 grid md:grid-cols-2 gap-6">
          <div>
            <h3 className="font-semibold text-indigo-600 mb-3 flex items-center gap-2"><FaIdCard /> Informations personnelles</h3>
            <div className="space-y-2 text-sm">
              <p><strong>Genre :</strong> {GenreLabels[personnel.genre]}</p>
              <p><strong>Date naissance :</strong> {personnel.dateNaissance ? new Date(personnel.dateNaissance).toLocaleDateString('fr-FR') : '-'}</p>
              <p><strong>Adresse :</strong> {personnel.adresse || '-'}</p>
              <p><strong>Téléphone :</strong> {personnel.telephone || '-'}</p>
              <p><strong>Email :</strong> {personnel.email || '-'}</p>
            </div>
          </div>
          <div>
            <h3 className="font-semibold text-indigo-600 mb-3 flex items-center gap-2"><FaBriefcase /> Informations professionnelles</h3>
            <div className="space-y-2 text-sm">
              <p><strong>Fonction :</strong> {personnel.fonction}</p>
              <p><strong>Service :</strong> {personnel.service || '-'}</p>
              <p><strong>Date embauche :</strong> {personnel.dateEmbauche ? new Date(personnel.dateEmbauche).toLocaleDateString('fr-FR') : '-'}</p>
              <p><strong>Salaire :</strong> {personnel.salaire ? `${personnel.salaire.toLocaleString()} €` : '-'}</p>
              <p><strong>Type contrat :</strong> {personnel.typeContrat ? TypeContratLabels[personnel.typeContrat] : '-'}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PersonnelDetails;