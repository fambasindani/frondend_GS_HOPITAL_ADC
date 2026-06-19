'use client';

import { useState, useEffect } from 'react';
import { FaTimes, FaSave } from 'react-icons/fa';
import { soinInfirmierService } from '@/app/services/soinInfirmierService';
import { hospitalisationService } from '@/app/services/hospitalisationService';
import { PersonnelSearchSelect } from '@/app/components/common/PersonnelSearchSelect';
import { FormInput } from '../common/FormInput';
import { FormTextarea } from '../common/FormTextarea';
import { FormSelect } from '../common/FormSelect';
import { toast } from 'react-hot-toast';
import { SoinInfirmier, SoinInfirmierRequest } from '@/app/types/soin';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  initialData?: SoinInfirmier | null;
  hospitalisationId?: number; // optionnel, si non fourni on affiche un sélecteur
}

export default function SoinInfirmierFormModal({ isOpen, onClose, onSuccess, initialData, hospitalisationId }: Props) {
  const [loading, setLoading] = useState(false);
  const [hospitalisations, setHospitalisations] = useState<{ idHospitalisation: number; patientNom: string }[]>([]);
  const [form, setForm] = useState<SoinInfirmierRequest>({
    idHospitalisation: hospitalisationId || 0,
    idInfirmier: 0,
    dateSoin: new Date().toISOString().slice(0, 16),
    typeSoin: '',
    description: '',
    observations: '',
    signatureInfirmier: false,
  });

  // Charger la liste des hospitalisations si aucun ID n'est passé
  useEffect(() => {
    if (!hospitalisationId) {
      hospitalisationService.getSimpleList().then(setHospitalisations).catch(console.error);
    }
  }, [hospitalisationId]);

  useEffect(() => {
    if (initialData) {
      setForm({
        idHospitalisation: initialData.idHospitalisation,
        idInfirmier: initialData.idInfirmier,
        dateSoin: initialData.dateSoin.slice(0, 16),
        typeSoin: initialData.typeSoin,
        description: initialData.description || '',
        observations: initialData.observations || '',
        signatureInfirmier: initialData.signatureInfirmier,
      });
    } else {
      setForm({
        idHospitalisation: hospitalisationId || 0,
        idInfirmier: 0,
        dateSoin: new Date().toISOString().slice(0, 16),
        typeSoin: '',
        description: '',
        observations: '',
        signatureInfirmier: false,
      });
    }
  }, [initialData, hospitalisationId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.idHospitalisation) {
      toast.error('Veuillez sélectionner une hospitalisation');
      return;
    }
    if (!form.typeSoin) {
      toast.error('Le type de soin est requis');
      return;
    }
    if (!form.idInfirmier) {
      toast.error('Veuillez sélectionner un infirmier');
      return;
    }
    setLoading(true);
    try {
      const payload = {
        ...form,
        dateSoin: new Date(form.dateSoin).toISOString(),
      };
      if (initialData) {
        await soinInfirmierService.update(initialData.idSoin, payload);
        toast.success('Soin modifié');
      } else {
        await soinInfirmierService.create(payload);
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

  const hospitalisationOptions = [
    { value: 0, label: '-- Sélectionner --' },
    ...hospitalisations.map(h => ({
      value: h.idHospitalisation,
      label: `#${h.idHospitalisation} - ${h.patientNom}`,
    })),
  ];

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4 overflow-y-auto" onClick={onClose}>
      <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="sticky top-0 bg-gradient-to-r from-indigo-600 to-purple-600 p-4 flex justify-between items-center rounded-t-xl">
          <h3 className="text-xl font-semibold text-white">
            {initialData ? 'Modifier le soin' : 'Ajouter un soin'}
          </h3>
          <button onClick={onClose} className="text-white hover:text-gray-200"><FaTimes /></button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Sélection d'hospitalisation si non fournie */}
          {!hospitalisationId && (
            <FormSelect
              label="Hospitalisation "
              value={form.idHospitalisation}
              onChange={(e) => setForm({ ...form, idHospitalisation: Number(e.target.value) })}
              options={hospitalisationOptions}
              required
            />
          )}

          <FormInput
            label="Type de soin "
            value={form.typeSoin}
            onChange={(e) => setForm({ ...form, typeSoin: e.target.value })}
            required
          />
          <FormInput
            label="Date et heure du soin "
            type="datetime-local"
            value={form.dateSoin}
            onChange={(e) => setForm({ ...form, dateSoin: e.target.value })}
            required
          />

          <PersonnelSearchSelect
            value={form.idInfirmier}
            onChange={(id) => setForm({ ...form, idInfirmier: id || 0 })}
            label="Infirmier "
            required
            placeholder="Rechercher un infirmier..."
          />

          <FormTextarea
            label="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            rows={2}
          />
          <FormTextarea
            label="Observations"
            value={form.observations}
            onChange={(e) => setForm({ ...form, observations: e.target.value })}
            rows={2}
          />
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="signature"
              checked={form.signatureInfirmier}
              onChange={(e) => setForm({ ...form, signatureInfirmier: e.target.checked })}
              className="h-4 w-4"
            />
            <label htmlFor="signature" className="text-sm text-gray-700">Signature infirmier</label>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <button type="button" onClick={onClose} className="border px-4 py-2 rounded-lg">Annuler</button>
            <button type="submit" disabled={loading} className="bg-indigo-600 text-white px-4 py-2 rounded-lg flex items-center gap-2">
              <FaSave /> {loading ? 'Enregistrement...' : (initialData ? 'Modifier' : 'Ajouter')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}