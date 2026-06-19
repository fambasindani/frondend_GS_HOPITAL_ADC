// app/components/soins/SoinPrescritFormModal.tsx
'use client';

import { useState, useEffect } from 'react';
import { FaTimes, FaSave, FaUserMd } from 'react-icons/fa';
import { soinPrescritService } from '@/app/services/soinPrescritService';
import { personnelService } from '@/app/services/personnelService';
import { FormSelect } from '../common/FormSelect';
import { FormInput } from '../common/FormInput';
import { toast } from 'react-hot-toast';
import { StatutSoin, SoinPrescrit } from '@/app/types/soin';

const statutOptions = [
  { value: StatutSoin.Prescrit, label: 'Prescrit' },
  { value: StatutSoin.EnCours, label: 'En cours' },
  { value: StatutSoin.Realise, label: 'Réalisé' },
  { value: StatutSoin.Annule, label: 'Annulé' },
];

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  initialData?: SoinPrescrit | null;
  prescriptionId: number;
  patientId: number;
}

export default function SoinPrescritFormModal({ isOpen, onClose, onSuccess, initialData, prescriptionId, patientId }: Props) {
  const [loading, setLoading] = useState(false);
  const [personnels, setPersonnels] = useState<{ idPersonnel: number; nom: string; prenom: string }[]>([]);
  const [form, setForm] = useState({
    idPrescription: prescriptionId,
    idPatient: patientId,
    idInfirmier: 0,
    description: '',
    instructions: '',
    frequence: '',
    duree: '',
    statut: StatutSoin.Prescrit,
  });

  useEffect(() => {
    if (initialData) {
      setForm({
        idPrescription: initialData.idPrescription,
        idPatient: initialData.idPatient,
        idInfirmier: initialData.idInfirmier || 0,
        description: initialData.description,
        instructions: initialData.instructions || '',
        frequence: initialData.frequence || '',
        duree: initialData.duree || '',
        statut: initialData.statut,
      });
    } else {
      setForm({
        idPrescription: prescriptionId,
        idPatient: patientId,
        idInfirmier: 0,
        description: '',
        instructions: '',
        frequence: '',
        duree: '',
        statut: StatutSoin.Prescrit,
      });
    }
  }, [initialData, prescriptionId, patientId]);

  useEffect(() => {
    const fetchPersonnels = async () => {
      try {
        const data = await personnelService.getSimpleList();
        setPersonnels(data);
      } catch (error) {
        console.warn('getSimpleList non disponible, utilisation de search', error);
        try {
          const result = await personnelService.search('', 1, 100);
          const items = result.items.map(p => ({ idPersonnel: p.idPersonnel, nom: p.nom, prenom: p.prenom }));
          setPersonnels(items);
        } catch (err) {
          console.error('Erreur chargement personnels:', err);
          setPersonnels([]);
        }
      }
    };
    fetchPersonnels();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.description.trim()) {
      toast.error('La description est requise');
      return;
    }
    setLoading(true);
    try {
      if (initialData) {
        await soinPrescritService.update(initialData.idSoin, form);
        toast.success('Soin modifié');
      } else {
        await soinPrescritService.create(form);
        toast.success('Soin ajouté');
      }
      onSuccess();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Erreur');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4 overflow-y-auto" onClick={onClose}>
      <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        {/* En-tête avec le même gradient que les autres modals */}
        <div className="sticky top-0 bg-gradient-to-r from-indigo-600 to-purple-600 p-4 flex justify-between items-center rounded-t-xl">
          <h3 className="text-xl font-semibold text-white flex items-center gap-2">
            <FaUserMd /> {initialData ? 'Modifier le soin' : 'Ajouter un soin'}
          </h3>
          <button onClick={onClose} className="text-white hover:text-gray-200 transition-colors">
            <FaTimes size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <FormInput
            label="Description "
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            required
          />
          <FormInput
            label="Instructions"
            value={form.instructions}
            onChange={(e) => setForm({ ...form, instructions: e.target.value })}
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormInput
              label="Fréquence (ex: 2x/jour)"
              value={form.frequence}
              onChange={(e) => setForm({ ...form, frequence: e.target.value })}
            />
            <FormInput
              label="Durée (ex: 5 jours)"
              value={form.duree}
              onChange={(e) => setForm({ ...form, duree: e.target.value })}
            />
          </div>
          <FormSelect
            label="Statut"
            value={form.statut}
            onChange={(e) => setForm({ ...form, statut: e.target.value as StatutSoin })}
            options={statutOptions}
          />
          <FormSelect
            label="Infirmier (optionnel)"
            value={form.idInfirmier}
            onChange={(e) => setForm({ ...form, idInfirmier: Number(e.target.value) })}
            options={[
              { value: 0, label: '-- Sélectionner --' },
              ...personnels.map(p => ({ value: p.idPersonnel, label: `${p.nom} ${p.prenom}` })),
            ]}
          />

          <div className="flex justify-end gap-3 pt-4">
            <button type="button" onClick={onClose} className="border border-gray-300 px-4 py-2 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors">
              Annuler
            </button>
            <button type="submit" disabled={loading} className="bg-indigo-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-indigo-500 transition-colors disabled:opacity-50">
              <FaSave /> {loading ? 'Enregistrement...' : (initialData ? 'Modifier' : 'Ajouter')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}