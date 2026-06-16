'use client';

import { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { FaTimes, FaSave } from 'react-icons/fa';
import { FormInput } from '../../common/FormInput';
import { FormTextarea } from '../../common/FormTextarea';
import { categorieService } from '@/app/services/categorieService';
import { CategorieCreate, Categorie } from '@/app/types/categorie';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  initialData?: Categorie | null;
}

export default function CategorieFormModal({ isOpen, onClose, onSuccess, initialData }: Props) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<CategorieCreate>({
    nomCategorie: '',
    description: '',
    codeCategorie: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (initialData) {
      setFormData({
        nomCategorie: initialData.nomCategorie,
        description: initialData.description || '',
        codeCategorie: initialData.codeCategorie || '',
      });
    } else {
      setFormData({ nomCategorie: '', description: '', codeCategorie: '' });
    }
    setErrors({});
  }, [initialData, isOpen]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.nomCategorie?.trim()) newErrors.nomCategorie = 'Le nom est requis';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      if (initialData?.idCategorie) {
        await categorieService.update(initialData.idCategorie, formData);
        toast.success('Catégorie mise à jour');
      } else {
        await categorieService.create(formData);
        toast.success('Catégorie créée');
      }
      onSuccess();
      onClose();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Erreur');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6" onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-semibold">{initialData ? 'Modifier catégorie' : 'Nouvelle catégorie'}</h3>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700"><FaTimes /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <FormInput
            label="Nom de la catégorie"
            name="nomCategorie"
            value={formData.nomCategorie}
            onChange={handleChange}
            required
            error={errors.nomCategorie}
          />
          <FormInput
            label="Code catégorie"
            name="codeCategorie"
            value={formData.codeCategorie}
            onChange={handleChange}
          />
          <FormTextarea
            label="Description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows={3}
          />
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="border px-4 py-2 rounded">Annuler</button>
            <button type="submit" disabled={loading} className="bg-indigo-600 text-white px-4 py-2 rounded disabled:opacity-50">
              {loading ? 'Enregistrement...' : (initialData ? 'Modifier' : 'Ajouter')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}