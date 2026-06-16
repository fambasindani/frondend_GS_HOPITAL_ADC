// app/components/admin/UserFormModal.tsx
'use client';

import React, { useState, useEffect } from 'react';
import { FaTimes, FaSave } from 'react-icons/fa';
import { FormInput } from '@/app/components/common/FormInput';
import { FormSelect } from '@/app/components/common/FormSelect';
import { PersonnelSearchSelect } from '@/app/components/common/PersonnelSearchSelect';
import { userService } from '@/app/services/userService';
import { User, UserRole } from '@/app/types/user';
import { toast } from 'react-hot-toast';

interface UserFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  initialData?: User | null;
}

const roleOptions = [
  { value: 'ADMIN', label: 'Admin' },
  { value: 'PHARMACIEN', label: 'Pharmacien' },
  { value: 'MEDECIN', label: 'Médecin' },
  { value: 'SECRETAIRE', label: 'Secrétaire' },
];

export default function UserFormModal({ isOpen, onClose, onSuccess, initialData }: UserFormModalProps) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    id: 0,
    personnelId: 0,
    email: '',
    password: '',
    confirmPassword: '',
    role: 'PHARMACIEN' as UserRole,
    isActive: true,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [personnelError, setPersonnelError] = useState('');

  useEffect(() => {
    if (initialData) {
      setFormData({
        id: initialData.id,
        personnelId: initialData.personnelId || 0,
        email: initialData.email,
        password: '',
        confirmPassword: '',
        role: initialData.role,
        isActive: initialData.actif,
      });
    } else if (isOpen) {
      setFormData({
        id: 0,
        personnelId: 0,
        email: '',
        password: '',
        confirmPassword: '',
        role: 'PHARMACIEN',
        isActive: true,
      });
      setErrors({});
      setPersonnelError('');
    }
  }, [initialData, isOpen]);

  const handlePersonnelChange = (id: number | null, nom?: string, prenom?: string, email?: string) => {
    setFormData(prev => ({
      ...prev,
      personnelId: id || 0,
      email: email || '',
    }));
    if (id) setPersonnelError('');
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData(prev => ({ ...prev, [name]: checked }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!formData.personnelId) newErrors.personnelId = 'Sélectionnez un personnel';
    if (!formData.email) newErrors.email = 'Email requis';
    else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Email invalide';
    if (!initialData) {
      // en création : password obligatoire
      if (!formData.password) newErrors.password = 'Mot de passe requis';
      else if (formData.password.length < 4) newErrors.password = 'Minimum 4 caractères';
      if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = 'Les mots de passe ne correspondent pas';
    } else if (formData.password) {
      // en modification : si un nouveau mot de passe est saisi, on vérifie la confirmation
      if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = 'Les mots de passe ne correspondent pas';
    }
    setErrors(newErrors);
    setPersonnelError(newErrors.personnelId || '');
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      if (initialData) {
        // Modification
        const payload: any = {
          id: formData.id,
          email: formData.email,
          role: formData.role,
          isActive: formData.isActive,
          personnelId: formData.personnelId || null,
        };
        if (formData.password) {
          payload.password = formData.password;
          payload.confirmPassword = formData.confirmPassword;
        }
        await userService.update(initialData.id, payload);
        toast.success('Utilisateur modifié');
      } else {
        // Création
        await userService.create({
          personnelId: formData.personnelId,
          email: formData.email,
          password: formData.password,
          confirmPassword: formData.confirmPassword,
          role: formData.role,
        });
        toast.success('Utilisateur créé');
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
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4 overflow-y-auto" onClick={onClose}>
      <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="sticky top-0 bg-gradient-to-r from-indigo-600 to-purple-600 p-4 flex justify-between items-center rounded-t-xl">
          <h3 className="text-xl font-semibold text-white">
            {initialData ? 'Modifier l\'utilisateur' : 'Nouvel utilisateur'}
          </h3>
          <button onClick={onClose} className="text-white hover:text-gray-200"><FaTimes /></button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="space-y-4">
            <PersonnelSearchSelect
              value={formData.personnelId}
              onChange={handlePersonnelChange}
              label="Personnel *"
              required
              error={personnelError}
            />
            <FormInput
              label="Email *"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              required
              error={errors.email}
            />
            {!initialData && (
              <>
                <FormInput
                  label="Mot de passe *"
                  name="password"
                  type="password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  error={errors.password}
                />
                <FormInput
                  label="Confirmer le mot de passe *"
                  name="confirmPassword"
                  type="password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required
                  error={errors.confirmPassword}
                />
              </>
            )}
            {initialData && (
              <>
                <FormInput
                  label="Nouveau mot de passe (laisser vide pour ne pas changer)"
                  name="password"
                  type="password"
                  value={formData.password}
                  onChange={handleChange}
                />
                <FormInput
                  label="Confirmer"
                  name="confirmPassword"
                  type="password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  error={errors.confirmPassword}
                />
              </>
            )}
            <FormSelect
              label="Rôle *"
              name="role"
              value={formData.role}
              onChange={handleChange}
              options={roleOptions}
            />
            <div className="flex items-center gap-2 pt-2">
              <input
                type="checkbox"
                id="isActive"
                name="isActive"
                checked={formData.isActive}
                onChange={handleChange}
                className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
              />
              <label htmlFor="isActive" className="text-sm text-gray-700">Utilisateur actif</label>
            </div>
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