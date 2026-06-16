'use client';

import { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { FaTimes, FaSave } from 'react-icons/fa';
import { FormInput } from '../common/FormInput';
import { FormTextarea } from '../common/FormTextarea';
import { constanteService } from '@/app/services/constanteService';
import { ConstanteCreate, Constante } from '@/app/types/constante';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  idHospitalisation: number;
  initialData?: Constante | null;
}

export default function ConstanteFormModal({ isOpen, onClose, onSuccess, idHospitalisation, initialData }: Props) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<Partial<ConstanteCreate>>({
    idHospitalisation: idHospitalisation,
    dateMesure: new Date().toISOString().slice(0, 16),
    temperature: null,
    pouls: null,
    pressionSystolique: null,
    pressionDiastolique: null,
    saturation: null,
    frequenceRespiratoire: null,
    glycemie: null,
    douleurEchelle: null,
    prisePar: '',
    observations: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (initialData) {
      setFormData({
        idHospitalisation: initialData.idHospitalisation,
        dateMesure: initialData.dateMesure.slice(0, 16),
        temperature: initialData.temperature,
        pouls: initialData.pouls,
        pressionSystolique: initialData.pressionSystolique,
        pressionDiastolique: initialData.pressionDiastolique,
        saturation: initialData.saturation,
        frequenceRespiratoire: initialData.frequenceRespiratoire,
        glycemie: initialData.glycemie,
        douleurEchelle: initialData.douleurEchelle,
        prisePar: initialData.prisePar || '',
        observations: initialData.observations || '',
      });
    } else {
      setFormData({
        idHospitalisation: idHospitalisation,
        dateMesure: new Date().toISOString().slice(0, 16),
        temperature: null,
        pouls: null,
        pressionSystolique: null,
        pressionDiastolique: null,
        saturation: null,
        frequenceRespiratoire: null,
        glycemie: null,
        douleurEchelle: null,
        prisePar: '',
        observations: '',
      });
    }
  }, [initialData, idHospitalisation, isOpen]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    let newValue: any = value;
    if (type === 'number') newValue = value === '' ? null : Number(value);
    setFormData(prev => ({ ...prev, [name]: newValue }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.dateMesure) newErrors.dateMesure = 'Date et heure requises';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const payload = {
        ...formData,
        dateMesure: new Date(formData.dateMesure!).toISOString(),
        idHospitalisation: Number(idHospitalisation),
      };
      if (initialData?.idConstante) {
        await constanteService.update(initialData.idConstante, payload);
        toast.success('Constante mise à jour');
      } else {
        await constanteService.create(payload as ConstanteCreate);
        toast.success('Constante ajoutée');
      }
      onSuccess();
      onClose();
    } catch (error) {
      toast.error('Erreur');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full p-6" onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-semibold">{initialData ? 'Modifier constante' : 'Nouvelle constante'}</h3>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700"><FaTimes /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <FormInput
            label="Date et heure"
            name="dateMesure"
            type="datetime-local"
            value={formData.dateMesure || ''}
            onChange={handleChange}
            required
            error={errors.dateMesure}
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormInput label="Température (°C)" name="temperature" type="number" step="0.1" value={formData.temperature ?? ''} onChange={handleChange} />
            <FormInput label="Pouls (bpm)" name="pouls" type="number" value={formData.pouls ?? ''} onChange={handleChange} />
            <FormInput label="Pression systolique" name="pressionSystolique" type="number" value={formData.pressionSystolique ?? ''} onChange={handleChange} />
            <FormInput label="Pression diastolique" name="pressionDiastolique" type="number" value={formData.pressionDiastolique ?? ''} onChange={handleChange} />
            <FormInput label="Saturation O2 (%)" name="saturation" type="number" value={formData.saturation ?? ''} onChange={handleChange} />
            <FormInput label="Fréquence respiratoire" name="frequenceRespiratoire" type="number" value={formData.frequenceRespiratoire ?? ''} onChange={handleChange} />
            <FormInput label="Glycémie (g/L)" name="glycemie" type="number" step="0.1" value={formData.glycemie ?? ''} onChange={handleChange} />
            <FormInput label="Douleur (0-10)" name="douleurEchelle" type="number" min="0" max="10" value={formData.douleurEchelle ?? ''} onChange={handleChange} />
          </div>
          <FormInput label="Prise par" name="prisePar" value={formData.prisePar || ''} onChange={handleChange} placeholder="Infirmier(ère)" />
          <FormTextarea label="Observations" name="observations" value={formData.observations || ''} onChange={handleChange} rows={2} />
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="border px-4 py-2 rounded">Annuler</button>
            <button type="submit" disabled={loading} className="bg-indigo-600 text-white px-4 py-2 rounded disabled:opacity-50">
              {loading ? 'Enregistrement...' : initialData ? 'Modifier' : 'Ajouter'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}