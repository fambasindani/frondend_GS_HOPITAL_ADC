'use client';

import React, { useState, useEffect } from 'react';
import { FaTimes, FaSave, FaBuilding, FaUser, FaPhone, FaEnvelope, FaMapMarkerAlt, FaGlobe, FaIdCard, FaDollarSign, FaStar } from 'react-icons/fa';
import { FormInput } from '../../common/FormInput';
import { FormTextarea } from '../../common/FormTextarea';
import { FormSelect } from '../../common/FormSelect';
import { fournisseurService } from '@/app/services/fournisseurService';
import { FournisseurCreate, Fournisseur } from '@/app/types/fournisseur';
import { toast } from 'react-hot-toast';

interface FournisseurFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  initialData?: Fournisseur | null;
}

const ouiNonOptions = [
  { value: 'true', label: 'Oui' },
  { value: 'false', label: 'Non' }
];

const FournisseurFormModal: React.FC<FournisseurFormModalProps> = ({ isOpen, onClose, onSuccess, initialData }) => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<FournisseurCreate>({
    nomFournisseur: '',
    contactNom: '',
    contactFonction: '',
    telephone: '',
    email: '',
    adresse: '',
    siteWeb: '',
    siret: '',
    numeroAgrement: '',
    conditionsPaiement: '',
    delaiLivraison: null,
    note: null,
    actif: true,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (initialData) {
      setFormData({
        nomFournisseur: initialData.nomFournisseur,
        contactNom: initialData.contactNom || '',
        contactFonction: initialData.contactFonction || '',
        telephone: initialData.telephone || '',
        email: initialData.email || '',
        adresse: initialData.adresse || '',
        siteWeb: initialData.siteWeb || '',
        siret: initialData.siret || '',
        numeroAgrement: initialData.numeroAgrement || '',
        conditionsPaiement: initialData.conditionsPaiement || '',
        delaiLivraison: initialData.delaiLivraison,
        note: initialData.note,
        actif: initialData.actif,
      });
    } else {
      setFormData({
        nomFournisseur: '',
        contactNom: '',
        contactFonction: '',
        telephone: '',
        email: '',
        adresse: '',
        siteWeb: '',
        siret: '',
        numeroAgrement: '',
        conditionsPaiement: '',
        delaiLivraison: null,
        note: null,
        actif: true,
      });
    }
  }, [initialData, isOpen]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    let newValue: any = value;
    if (type === 'number') newValue = value === '' ? null : Number(value);
    setFormData(prev => ({ ...prev, [name]: newValue }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!formData.nomFournisseur?.trim()) newErrors.nomFournisseur = 'Le nom du fournisseur est requis';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      if (initialData?.idFournisseur) {
        await fournisseurService.update(initialData.idFournisseur, formData);
        toast.success('Fournisseur modifié');
      } else {
        await fournisseurService.create(formData);
        toast.success('Fournisseur créé');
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
      <div className="bg-white rounded-xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        {/* En-tête bleu dégradé */}
        <div className="sticky top-0 bg-gradient-to-r from-indigo-600 to-purple-600 p-4 flex justify-between items-center rounded-t-xl">
          <h3 className="text-xl font-semibold text-white">
            {initialData ? 'Modifier le fournisseur' : 'Nouveau fournisseur'}
          </h3>
          <button onClick={onClose} className="text-white hover:text-gray-200"><FaTimes /></button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* 3 colonnes sur grands écrans, 2 sur moyens, 1 sur petits */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <FormInput
              label="Nom du fournisseur *"
              name="nomFournisseur"
              value={formData.nomFournisseur}
              onChange={handleChange}
              required
              error={errors.nomFournisseur}
              icon={<FaBuilding />}
            />
            <FormInput label="Contact (nom)" name="contactNom" value={formData.contactNom || ''} onChange={handleChange} icon={<FaUser />} />
            <FormInput label="Fonction du contact" name="contactFonction" value={formData.contactFonction || ''} onChange={handleChange} />
            <FormInput label="Téléphone" name="telephone" value={formData.telephone || ''} onChange={handleChange} icon={<FaPhone />} />
            <FormInput label="Email" name="email" type="email" value={formData.email || ''} onChange={handleChange} icon={<FaEnvelope />} />
            <FormInput label="Site web" name="siteWeb" value={formData.siteWeb || ''} onChange={handleChange} icon={<FaGlobe />} />
            <FormInput label="SIRET" name="siret" value={formData.siret || ''} onChange={handleChange} icon={<FaIdCard />} />
            <FormInput label="N° Agrément" name="numeroAgrement" value={formData.numeroAgrement || ''} onChange={handleChange} />
            <FormInput label="Conditions de paiement" name="conditionsPaiement" value={formData.conditionsPaiement || ''} onChange={handleChange} icon={<FaDollarSign />} />
            <FormInput label="Délai de livraison (jours)" name="delaiLivraison" type="number" value={formData.delaiLivraison?.toString() || ''} onChange={handleChange} />
            <FormInput label="Note (0-5)" name="note" type="number" step="0.1" min="0" max="5" value={formData.note?.toString() || ''} onChange={handleChange} icon={<FaStar />} />
            <FormSelect
              label="Actif"
              name="actif"
              value={formData.actif ? 'true' : 'false'}
              onChange={(e) => setFormData(prev => ({ ...prev, actif: e.target.value === 'true' }))}
              options={ouiNonOptions}
            />
          </div>

          <FormTextarea
            label="Adresse"
            name="adresse"
            value={formData.adresse || ''}
            onChange={handleChange}
            rows={2}
            icon={<FaMapMarkerAlt />}
          />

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
};

export default FournisseurFormModal;