// components/specialites/SpecialiteForm.tsx
'use client';

import { Specialite, SpecialiteCreate } from '@/app/types/specialite';
import React, { useState } from 'react';
import { FaTag, FaUserTie, FaPhone, FaEnvelope, FaCheckCircle } from 'react-icons/fa';
import { FormInput } from '../common/FormInput';
import { FormTextarea } from '../common/FormTextarea';
;

interface SpecialiteFormProps {
  initialValues?: Specialite | null;
  onSubmit: (data: SpecialiteCreate | Specialite) => Promise<void>;
  onCancel: () => void;
}

const SpecialiteForm: React.FC<SpecialiteFormProps> = ({ initialValues, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState<SpecialiteCreate>({
    nomSpecialite: initialValues?.nomSpecialite || '',
    description: initialValues?.description || '',
    chefService: initialValues?.chefService || '',
    telephoneService: initialValues?.telephoneService || '',
    emailService: initialValues?.emailService || '',
    actif: initialValues?.actif ?? true,
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    const checked = type === 'checkbox' ? (e.target as HTMLInputElement).checked : undefined;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!formData.nomSpecialite?.trim()) newErrors.nomSpecialite = 'Le nom est requis';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;
    setLoading(true);
    try {
      if (initialValues?.idSpecialite) {
        await onSubmit({ ...formData, idSpecialite: initialValues.idSpecialite });
      } else {
        await onSubmit(formData);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <FormInput
        label="Nom de la spécialité"
        name="nomSpecialite"
        value={formData.nomSpecialite}
        onChange={handleChange}
        required
        error={errors.nomSpecialite}
        icon={<FaTag />}
        placeholder="Ex: Cardiologie"
      />

      <FormInput
        label="Chef de service"
        name="chefService"
        value={formData.chefService}
        onChange={handleChange}
        error={errors.chefService}
        icon={<FaUserTie />}
        placeholder="Dr. Dupont"
      />

      <FormTextarea
        label="Description"
        name="description"
        value={formData.description}
        onChange={handleChange}
        error={errors.description}
        rows={3}
        placeholder="Description de la spécialité..."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormInput
          label="Téléphone"
          name="telephoneService"
          value={formData.telephoneService}
          onChange={handleChange}
          error={errors.telephoneService}
          icon={<FaPhone />}
          placeholder="01 23 45 67 89"
        />
        <FormInput
          label="Email"
          name="emailService"
          type="email"
          value={formData.emailService}
          onChange={handleChange}
          error={errors.emailService}
          icon={<FaEnvelope />}
          placeholder="contact@service.fr"
        />
      </div>

      <div className="flex items-center">
        <input
          type="checkbox"
          id="actif"
          name="actif"
          checked={formData.actif}
          onChange={handleChange}
          className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
        />
        <label htmlFor="actif" className="ml-2 flex items-center text-sm text-gray-700">
          <FaCheckCircle className="mr-1 text-green-500" /> Actif
        </label>
      </div>

      <div className="flex justify-end gap-3 pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg border border-gray-300 px-5 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          Annuler
        </button>
        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 disabled:opacity-50"
        >
          {loading ? 'Enregistrement...' : initialValues ? 'Modifier' : 'Ajouter'}
        </button>
      </div>
    </form>
  );
};

export default SpecialiteForm;