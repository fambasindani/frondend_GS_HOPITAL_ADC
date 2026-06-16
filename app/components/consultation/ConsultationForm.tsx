// app/components/consultation/ConsultationForm.tsx
'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import { FaSave, FaArrowLeft, FaUser, FaCalendarAlt, FaHeartbeat, FaPills, FaCalendarCheck } from 'react-icons/fa';
import { ConsultationCreate } from '@/app/types/consultation';
import { consultationService } from '@/app/services/consultationService';
import { patientService } from '@/app/services/patientService';
import { medecinService } from '@/app/services/medecinService';
import { FormInput } from '../common/FormInput';
import { FormTextarea } from '../common/FormTextarea';
import { FormSelect } from '../common/FormSelect';
import SelectionModal from '@/app/ui/SelectionModal';

interface SelectableItem {
  id: number;
  nom: string;
  prenom: string;
}

interface Props {
  initialData?: ConsultationCreate;
  isEdit?: boolean;
  id?: number;
}

const formatDateTimeLocal = (date?: string | null): string => {
  if (!date) return '';
  if (date.includes('T')) return date.slice(0, 16);
  return `${date}T00:00`;
};

const ConsultationForm: React.FC<Props> = ({ initialData, isEdit, id }) => {
  const router = useRouter();

  const [formData, setFormData] = useState<ConsultationCreate>({
    idRdv: null,
    idPatient: 0,
    idMedecin: 0,
    dateConsultation: new Date().toISOString().slice(0, 16),
    motifConsultation: '',
    histoireMaladie: '',
    diagnostic: '',
    traitementPrescris: '',
    observations: '',
    temperature: null,
    pouls: null,
    pressionSystolique: null,
    pressionDiastolique: null,
    saturation: null,
    glycemie: null,
    poids: null,
    taille: null,
    certificatMedical: '',
    arretTravailDebut: '',
    arretTravailFin: '',
    evolution: '',
    prochainRdv: '',
    notesConfidentielles: '',
    ...(initialData || {})
  });

  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [patientModalOpen, setPatientModalOpen] = useState(false);
  const [doctorModalOpen, setDoctorModalOpen] = useState(false);
  const [selectedPatientName, setSelectedPatientName] = useState('');
  const [selectedDoctorName, setSelectedDoctorName] = useState('');

  useEffect(() => {
    if (formData.idPatient && formData.idPatient !== 0 && !selectedPatientName) {
      patientService.getById(formData.idPatient)
        .then(p => setSelectedPatientName(`${p.nom} ${p.prenom}`))
        .catch(() => {});
    }
    if (formData.idMedecin && formData.idMedecin !== 0 && !selectedDoctorName) {
      medecinService.getById(formData.idMedecin)
        .then(m => setSelectedDoctorName(`${m.nom} ${m.prenom}`))
        .catch(() => {});
    }
  }, [formData.idPatient, formData.idMedecin, selectedPatientName, selectedDoctorName]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    let newValue: string | number | null = value;

    if (type === 'number') {
      newValue = value === '' ? null : Number(value);
    }

    setFormData(prev => ({ ...prev, [name]: newValue }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!formData.idPatient || formData.idPatient === 0) newErrors.idPatient = 'Patient requis';
    if (!formData.idMedecin || formData.idMedecin === 0) newErrors.idMedecin = 'Médecin requis';
    if (!formData.dateConsultation) newErrors.dateConsultation = 'Date de consultation requise';
    if (!formData.motifConsultation?.trim()) newErrors.motifConsultation = 'Motif requis';
    if (!formData.evolution?.trim()) newErrors.evolution = 'Évolution requise';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) {
      toast.error('Veuillez corriger les erreurs');
      return;
    }
    setLoading(true);
    try {
      const payload: ConsultationCreate = {
        ...formData,
        dateConsultation: new Date(formData.dateConsultation).toISOString(),
        arretTravailDebut: formData.arretTravailDebut ? new Date(formData.arretTravailDebut).toISOString() : null,
        arretTravailFin: formData.arretTravailFin ? new Date(formData.arretTravailFin).toISOString() : null,
        prochainRdv: formData.prochainRdv ? new Date(formData.prochainRdv).toISOString() : null,
      };

      if (isEdit && id) {
        await consultationService.update(id, payload);
        toast.success('Consultation modifiée');
      } else {
        await consultationService.create(payload);
        toast.success('Consultation créée');
      }
      router.push('/consultations');
    } catch (error: unknown) {
      console.error(error);
      let message = 'Erreur lors de l\'enregistrement';
      if (error && typeof error === 'object' && 'response' in error) {
        const axiosError = error as { response?: { data?: { message?: string } } };
        message = axiosError.response?.data?.message || message;
      }
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8 bg-gray-50 p-6">
      {/* Navigation rapprochée */}
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={() => router.back()}
          className="flex items-center gap-2 rounded-md px-3 py-2 text-gray-600 transition hover:bg-gray-100 hover:text-indigo-600"
        >
          <FaArrowLeft /> Retour
        </button>
        <h2 className="text-2xl font-bold text-gray-800">
          {isEdit ? 'Modifier consultation' : 'Nouvelle consultation'}
        </h2>
      </div>

      {/* Section 1 : Patient & Médecin */}
      <div className="rounded-lg bg-white p-6 shadow-sm">
        <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold text-indigo-600">
          <FaUser /> Patient & Médecin
        </h3>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Patient <span className="text-red-500">*</span>
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={selectedPatientName}
                readOnly
                placeholder="Sélectionner un patient"
                className={`flex-1 rounded-md border bg-gray-50 px-3 py-2 ${errors.idPatient ? 'border-red-500' : 'border-gray-300'}`}
              />
              <button
                type="button"
                onClick={() => setPatientModalOpen(true)}
                className="rounded-md bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-500"
              >
                Choisir
              </button>
            </div>
            {errors.idPatient && <p className="mt-1 text-sm text-red-600">{errors.idPatient}</p>}
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Médecin <span className="text-red-500">*</span>
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={selectedDoctorName}
                readOnly
                placeholder="Sélectionner un médecin"
                className={`flex-1 rounded-md border bg-gray-50 px-3 py-2 ${errors.idMedecin ? 'border-red-500' : 'border-gray-300'}`}
              />
              <button
                type="button"
                onClick={() => setDoctorModalOpen(true)}
                className="rounded-md bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-500"
              >
                Choisir
              </button>
            </div>
            {errors.idMedecin && <p className="mt-1 text-sm text-red-600">{errors.idMedecin}</p>}
          </div>
        </div>
      </div>

      {/* Section 2 : Consultation */}
      <div className="rounded-lg bg-white p-6 shadow-sm">
        <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold text-indigo-600">
          <FaCalendarAlt /> Consultation
        </h3>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <FormInput
            label="Date consultation *"
            name="dateConsultation"
            type="datetime-local"
            value={formData.dateConsultation}
            onChange={handleChange}
            required
            error={errors.dateConsultation}
          />
          <FormInput
            label="Motif *"
            name="motifConsultation"
            value={formData.motifConsultation}
            onChange={handleChange}
            required
            error={errors.motifConsultation}
          />
          <FormTextarea label="Histoire de la maladie" name="histoireMaladie" value={formData.histoireMaladie || ''} onChange={handleChange} rows={3} />
          <FormTextarea label="Diagnostic" name="diagnostic" value={formData.diagnostic || ''} onChange={handleChange} rows={3} />
          <FormTextarea label="Traitement prescrit" name="traitementPrescris" value={formData.traitementPrescris || ''} onChange={handleChange} rows={3} />
          <FormTextarea label="Observations" name="observations" value={formData.observations || ''} onChange={handleChange} rows={3} />
        </div>
      </div>

      {/* Section 3 : Constantes */}
      <div className="rounded-lg bg-white p-6 shadow-sm">
        <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold text-indigo-600">
          <FaHeartbeat /> Constantes
        </h3>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
          <FormInput label="Température (°C)" name="temperature" type="number" step="0.1" value={formData.temperature ?? ''} onChange={handleChange} />
          <FormInput label="Pouls (bpm)" name="pouls" type="number" value={formData.pouls ?? ''} onChange={handleChange} />
          <FormInput label="Pression systolique" name="pressionSystolique" type="number" value={formData.pressionSystolique ?? ''} onChange={handleChange} />
          <FormInput label="Pression diastolique" name="pressionDiastolique" type="number" value={formData.pressionDiastolique ?? ''} onChange={handleChange} />
          <FormInput label="Saturation O2 (%)" name="saturation" type="number" value={formData.saturation ?? ''} onChange={handleChange} />
          <FormInput label="Glycémie (g/L)" name="glycemie" type="number" step="0.1" value={formData.glycemie ?? ''} onChange={handleChange} />
          <FormInput label="Poids (kg)" name="poids" type="number" step="0.1" value={formData.poids ?? ''} onChange={handleChange} />
          <FormInput label="Taille (m)" name="taille" type="number" step="0.01" value={formData.taille ?? ''} onChange={handleChange} />
        </div>
      </div>

      {/* Section 4 : Certificat & Arrêt */}
      <div className="rounded-lg bg-white p-6 shadow-sm">
        <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold text-indigo-600">
          <FaPills /> Certificat médical & Arrêt de travail
        </h3>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <FormInput label="Certificat médical" name="certificatMedical" value={formData.certificatMedical || ''} onChange={handleChange} />
          <FormInput label="Arrêt début" name="arretTravailDebut" type="date" value={formData.arretTravailDebut || ''} onChange={handleChange} />
          <FormInput label="Arrêt fin" name="arretTravailFin" type="date" value={formData.arretTravailFin || ''} onChange={handleChange} />
          <FormSelect
            label="Évolution *"
            name="evolution"
            value={formData.evolution || ''}
            onChange={handleChange}
            options={[
              { value: '', label: 'Veuillez Sélectionner' },
              { value: 'Favorable', label: 'Favorable' },
              { value: 'Stationnaire', label: 'Stationnaire' },
              { value: 'Defavorable', label: 'Défavorable' }
            ]}
            required
            error={errors.evolution}
          />
        </div>
      </div>

      {/* Section 5 : Suivi */}
      <div className="rounded-lg bg-white p-6 shadow-sm">
        <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold text-indigo-600">
          <FaCalendarCheck /> Suivi
        </h3>
        <div className="grid grid-cols-1 gap-4">
          <FormInput label="Prochain rendez-vous" name="prochainRdv" type="datetime-local" value={formatDateTimeLocal(formData.prochainRdv)} onChange={handleChange} />
          <FormTextarea label="Notes confidentielles" name="notesConfidentielles" value={formData.notesConfidentielles || ''} onChange={handleChange} rows={3} />
        </div>
      </div>

      {/* Actions */}
      <div className="flex justify-end gap-4">
        <button
          type="button"
          onClick={() => router.back()}
          className="rounded-md border border-gray-300 px-6 py-2 text-gray-700 hover:bg-gray-50"
        >
          Annuler
        </button>
        <button
          type="submit"
          disabled={loading}
          className="flex items-center gap-2 rounded-md bg-indigo-600 px-6 py-2 text-white hover:bg-indigo-500 disabled:opacity-50"
        >
          {loading ? 'Enregistrement...' : <><FaSave /> Enregistrer</>}
        </button>
      </div>

      {/* Modals de sélection */}
      <SelectionModal
        isOpen={patientModalOpen}
        onClose={() => setPatientModalOpen(false)}
        onSelect={(item: SelectableItem) => {
          setFormData(prev => ({ ...prev, idPatient: item.id }));
          setSelectedPatientName(`${item.nom} ${item.prenom}`);
        }}
        title="Sélectionner un patient"
        fetchItems={async (search) => {
          const res = await patientService.getSimpleList(search);
          return res;
        }}
      />
      <SelectionModal
        isOpen={doctorModalOpen}
        onClose={() => setDoctorModalOpen(false)}
        onSelect={(item: SelectableItem) => {
          setFormData(prev => ({ ...prev, idMedecin: item.id }));
          setSelectedDoctorName(`${item.nom} ${item.prenom}`);
        }}
        title="Sélectionner un médecin"
        fetchItems={async (search) => {
          const res = await medecinService.getSimpleList(search);
          return res;
        }}
      />
    </form>
  );
};

export default ConsultationForm;