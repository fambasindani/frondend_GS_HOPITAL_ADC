'use client';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import { FaSave, FaArrowLeft } from 'react-icons/fa';
import { personnelService } from '@/app/services/personnelService';
import type { PersonnelRequest, PersonnelUpdate, Genre, TypeContrat } from '@/app/types/personnel';
import { GenreLabels, TypeContratLabels } from '@/app/types/personnel';

interface PersonnelFormProps {
  initialData?: PersonnelUpdate | null;
  isEditMode: boolean;
  id?: number;
}

const PersonnelForm: React.FC<PersonnelFormProps> = ({ initialData, isEditMode, id }) => {
  const router = useRouter();
  const [form, setForm] = useState<PersonnelRequest>({
    matricule: '',
    nom: '',
    prenom: '',
    dateNaissance: null,
    genre: 'M',
    fonction: '',
    service: null,
    telephone: null,
    email: null,
    adresse: null,
    dateEmbauche: null,
    salaire: null,
    typeContrat: null,
    photo: null,
  });
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(isEditMode && !initialData);

  useEffect(() => {
    if (initialData) {
      setForm({
        matricule: initialData.matricule,
        nom: initialData.nom,
        prenom: initialData.prenom,
        dateNaissance: initialData.dateNaissance ? initialData.dateNaissance.split('T')[0] : null,
        genre: initialData.genre,
        fonction: initialData.fonction,
        service: initialData.service,
        telephone: initialData.telephone,
        email: initialData.email,
        adresse: initialData.adresse,
        dateEmbauche: initialData.dateEmbauche ? initialData.dateEmbauche.split('T')[0] : null,
        salaire: initialData.salaire,
        typeContrat: initialData.typeContrat,
        photo: initialData.photo,
      });
    } else if (isEditMode && id) {
      personnelService.getById(id).then(data => {
        setForm({
          matricule: data.matricule,
          nom: data.nom,
          prenom: data.prenom,
          dateNaissance: data.dateNaissance ? data.dateNaissance.split('T')[0] : null,
          genre: data.genre,
          fonction: data.fonction,
          service: data.service,
          telephone: data.telephone,
          email: data.email,
          adresse: data.adresse,
          dateEmbauche: data.dateEmbauche ? data.dateEmbauche.split('T')[0] : null,
          salaire: data.salaire,
          typeContrat: data.typeContrat,
          photo: data.photo,
        });
        setFetching(false);
      }).catch(() => {
        toast.error('Erreur chargement');
        router.push('/personnel');
      });
    }
  }, [initialData, id, isEditMode, router]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    setForm(prev => ({
      ...prev,
      [name]: type === 'number' ? (value ? parseFloat(value) : null) : value === '' ? null : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.matricule || !form.nom || !form.prenom || !form.fonction || !form.genre) {
      toast.error('Veuillez remplir tous les champs obligatoires');
      return;
    }
    setLoading(true);
    try {
      if (isEditMode && id) {
        const updateData: PersonnelUpdate = { ...form, idPersonnel: id };
        await personnelService.update(id, updateData);
        toast.success('Personnel mis à jour');
      } else {
        await personnelService.create(form);
        toast.success('Personnel créé');
      }
      router.push('/personnel');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Erreur');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) return <div className="p-6">Chargement...</div>;

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="flex items-center gap-4 mb-6">
        <button onClick={() => router.back()} className="text-gray-600 hover:text-indigo-600">
          <FaArrowLeft /> Retour
        </button>
        <h1 className="text-2xl font-bold">{isEditMode ? 'Modifier le personnel' : 'Nouveau personnel'}</h1>
      </div>
      <form onSubmit={handleSubmit} className="bg-white rounded-xl p-6 space-y-6 max-w-3xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium">Matricule *</label>
            <input name="matricule" value={form.matricule} onChange={handleChange} className="border p-2 rounded w-full" required />
          </div>
          <div>
            <label className="block text-sm font-medium">Nom *</label>
            <input name="nom" value={form.nom} onChange={handleChange} className="border p-2 rounded w-full" required />
          </div>
          <div>
            <label className="block text-sm font-medium">Prénom *</label>
            <input name="prenom" value={form.prenom} onChange={handleChange} className="border p-2 rounded w-full" required />
          </div>
          <div>
            <label className="block text-sm font-medium">Date naissance</label>
            <input name="dateNaissance" type="date" value={form.dateNaissance || ''} onChange={handleChange} className="border p-2 rounded w-full" />
          </div>
          <div>
            <label className="block text-sm font-medium">Genre *</label>
            <select name="genre" value={form.genre} onChange={handleChange} className="border p-2 rounded w-full">
              {Object.entries(GenreLabels).map(([val, label]) => (
                <option key={val} value={val}>{label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium">Fonction *</label>
            <input name="fonction" value={form.fonction} onChange={handleChange} className="border p-2 rounded w-full" required />
          </div>
          <div>
            <label className="block text-sm font-medium">Service</label>
            <input name="service" value={form.service || ''} onChange={handleChange} className="border p-2 rounded w-full" />
          </div>
          <div>
            <label className="block text-sm font-medium">Téléphone</label>
            <input name="telephone" value={form.telephone || ''} onChange={handleChange} className="border p-2 rounded w-full" />
          </div>
          <div>
            <label className="block text-sm font-medium">Email</label>
            <input name="email" type="email" value={form.email || ''} onChange={handleChange} className="border p-2 rounded w-full" />
          </div>
          <div>
            <label className="block text-sm font-medium">Adresse</label>
            <input name="adresse" value={form.adresse || ''} onChange={handleChange} className="border p-2 rounded w-full" />
          </div>
          <div>
            <label className="block text-sm font-medium">Date embauche</label>
            <input name="dateEmbauche" type="date" value={form.dateEmbauche || ''} onChange={handleChange} className="border p-2 rounded w-full" />
          </div>
          <div>
            <label className="block text-sm font-medium">Salaire</label>
            <input name="salaire" type="number" step="0.01" value={form.salaire || ''} onChange={handleChange} className="border p-2 rounded w-full" />
          </div>
          <div>
            <label className="block text-sm font-medium">Type contrat</label>
            <select name="typeContrat" value={form.typeContrat || ''} onChange={handleChange} className="border p-2 rounded w-full">
              <option value="">Non spécifié</option>
              {Object.entries(TypeContratLabels).map(([val, label]) => (
                <option key={val} value={val}>{label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium">Photo (URL)</label>
            <input name="photo" value={form.photo || ''} onChange={handleChange} className="border p-2 rounded w-full" placeholder="URL de la photo" />
          </div>
        </div>
        <div className="flex justify-end gap-4 pt-4">
          <button type="button" onClick={() => router.back()} className="border px-4 py-2 rounded">Annuler</button>
          <button type="submit" disabled={loading} className="bg-indigo-600 text-white px-4 py-2 rounded flex items-center gap-2">
            <FaSave /> {loading ? 'Enregistrement...' : 'Enregistrer'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default PersonnelForm;