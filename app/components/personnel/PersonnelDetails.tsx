'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import { 
  FaArrowLeft, FaEdit, FaEnvelope, FaPhone, FaMapMarkerAlt, 
  FaBriefcase, FaCalendarAlt, FaIdCard, FaUser, FaUserTie 
} from 'react-icons/fa';
import { personnelService } from '@/app/services/personnelService';
import type { PersonnelResponse } from '@/app/types/personnel';
import { GenreLabels, TypeContratLabels } from '@/app/types/personnel';
import Loading from '@/app/ui/Loading';

export default function PersonnelDetails() {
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
  if (!personnel) return <div className="p-10 text-center text-gray-500">Personnel introuvable.</div>;

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-8">
      <button onClick={() => router.back()} className="mb-6 flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-indigo-600 transition">
        <FaArrowLeft /> Retour à la liste
      </button>

      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
        {/* Header Profile */}
        <div className="bg-gradient-to-br from-indigo-600 to-indigo-800 p-8 text-white flex items-center gap-6">
          <div className="w-24 h-24 rounded-2xl bg-white/10 flex items-center justify-center overflow-hidden border-2 border-white/20">
            {personnel.photo ? <img src={personnel.photo} alt="Photo" className="w-full h-full object-cover" /> : <FaUser size={40} className="opacity-50" />}
          </div>
          <div className="flex-1">
            <h1 className="text-3xl font-bold">{personnel.nom} {personnel.prenom}</h1>
            <p className="opacity-80 font-medium">{personnel.fonction} • {personnel.service || 'Service non précisé'}</p>
            <div className="mt-2 inline-flex items-center gap-2 bg-white/10 px-3 py-1 rounded-full text-xs font-bold">
              <FaIdCard /> MATRICULE: {personnel.matricule}
            </div>
          </div>
          <button
            onClick={() => router.push(`/personnel/${id}/modifier`)}
            className="bg-white text-indigo-700 px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-indigo-50 transition flex items-center gap-2"
          >
            <FaEdit /> Modifier
          </button>
        </div>

        {/* Détails */}
        <div className="p-8 grid md:grid-cols-2 gap-8">
          <Section title="Informations Personnelles" icon={FaUserTie}>
            <DataRow label="Genre" value={GenreLabels[personnel.genre]} />
            <DataRow label="Date de naissance" value={personnel.dateNaissance ? new Date(personnel.dateNaissance).toLocaleDateString('fr-FR') : '-'} />
            <DataRow label="Adresse" value={personnel.adresse || '-'} icon={FaMapMarkerAlt} />
            <DataRow label="Téléphone" value={personnel.telephone || '-'} icon={FaPhone} />
            <DataRow label="Email" value={personnel.email || '-'} icon={FaEnvelope} />
          </Section>

          <Section title="Informations Professionnelles" icon={FaBriefcase}>
            <DataRow label="Date d'embauche" value={personnel.dateEmbauche ? new Date(personnel.dateEmbauche).toLocaleDateString('fr-FR') : '-'} icon={FaCalendarAlt} />
            <DataRow label="Type de contrat" value={personnel.typeContrat ? TypeContratLabels[personnel.typeContrat] : '-'} />
            <div className="mt-4 p-4 bg-indigo-50 rounded-xl border border-indigo-100">
              <p className="text-[10px] uppercase font-bold text-indigo-400">Salaire Mensuel</p>
              <p className="text-xl font-bold text-indigo-900">{personnel.salaire ? `${personnel.salaire.toLocaleString()} $` : '-'}</p>
            </div>
          </Section>
        </div>
      </div>
    </div>
  );
}

function Section({ title, icon: Icon, children }: any) {
  return (
    <div>
      <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-2">
        <Icon className="text-indigo-400" /> {title}
      </h3>
      <div className="space-y-4">{children}</div>
    </div>
  );
}

function DataRow({ label, value, icon: Icon }: any) {
  return (
    <div className="flex items-start gap-3">
      {Icon && <Icon className="text-gray-300 mt-1" />}
      <div>
        <p className="text-[10px] uppercase font-bold text-gray-400">{label}</p>
        <p className="text-sm font-semibold text-gray-700">{value}</p>
      </div>
    </div>
  );
}