'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import { FaArrowLeft, FaSave, FaTimes, FaDollarSign } from 'react-icons/fa';
import { FormInput } from '@/app/components/common/FormInput';
import { FormSelect } from '@/app/components/common/FormSelect';
import { FormTextarea } from '@/app/components/common/FormTextarea';
import { SpecialiteSearchSelect } from '@/app/components/common/SpecialiteSearchSelect';
import { chambreService } from '@/app/services/chambreService';
import { Chambre, ChambreCreate, StatutChambre, TypeChambre } from '@/app/types/chambre';

interface ChambreFormProps {
  initialData?: Chambre;
  isEditing?: boolean;
}

const statutOptions = Object.values(StatutChambre).map(s => ({ value: s, label: s }));
const typeOptions = Object.values(TypeChambre).map(t => ({ value: t, label: t }));

const ChambreForm: React.FC<ChambreFormProps> = ({ initialData, isEditing = false }) => {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<Partial<ChambreCreate>>({
    numeroChambre: '',
    etage: null,
    batiment: '',
    typeChambre: TypeChambre.Individuelle,
    statut: StatutChambre.Disponible,
    prixJour: null,
    idSpecialite: null,
    equipements: '',
    telephone: false,
    television: false,
    wifi: false,
    salleBainPrivee: true,
    accessibiliteHandicape: true,
    notes: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (initialData) {
      setFormData({
        numeroChambre: initialData.numeroChambre,
        etage: initialData.etage,
        batiment: initialData.batiment,
        typeChambre: initialData.typeChambre,
        statut: initialData.statut,
        prixJour: initialData.prixJour,
        idSpecialite: initialData.idSpecialite,
        equipements: initialData.equipements,
        telephone: initialData.telephone,
        television: initialData.television,
        wifi: initialData.wifi,
        salleBainPrivee: initialData.salleBainPrivee,
        accessibiliteHandicape: initialData.accessibiliteHandicape,
        notes: initialData.notes,
      });
    }
  }, [initialData]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData(prev => ({ ...prev, [name]: checked }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value === '' ? null : value }));
    }
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const handleSpecialiteChange = (id: number | null) => {
    setFormData(prev => ({ ...prev, idSpecialite: id }));
    if (errors.idSpecialite) setErrors(prev => ({ ...prev, idSpecialite: '' }));
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!formData.numeroChambre?.trim()) newErrors.numeroChambre = 'Le numéro de chambre est requis';
    if (!formData.typeChambre) newErrors.typeChambre = 'Le type de chambre est requis';
    if (!formData.statut) newErrors.statut = 'Le statut est requis';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) {
      toast.error('Veuillez corriger les erreurs');
      return;
    }
    setLoading(true);
    try {
      const dataToSend = {
        ...formData,
        prixJour: formData.prixJour ? parseFloat(formData.prixJour.toString()) : null,
        etage: formData.etage ? parseInt(formData.etage.toString()) : null,
      };
      if (isEditing && initialData) {
        await chambreService.update(initialData.idChambre, dataToSend);
        toast.success('Chambre mise à jour');
      } else {
        await chambreService.create(dataToSend as ChambreCreate);
        toast.success('Chambre créée');
      }
      router.push('/hospitalisations/chambres');
    } catch (error: any) {
      console.error(error);
      if (error.response?.data?.message) {
        toast.error(error.response.data.message);
      } else {
        toast.error('Une erreur est survenue');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      {/* Header avec bouton retour */}
      <div className="flex items-center gap-4 mb-6">
        <button
          onClick={() => router.push('/hospitalisations/chambres')}
          className="flex items-center gap-2 text-gray-600 hover:text-indigo-600"
        >
          <FaArrowLeft /> Retour
        </button>
        <h1 className="text-2xl font-bold text-gray-800">
          {isEditing ? `Modifier la chambre ${initialData?.numeroChambre || ''}` : 'Nouvelle chambre'}
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-xl shadow-sm p-6 space-y-8">
              {/* Informations générales */}
              <div>
                <h5 className="text-lg font-semibold text-indigo-600 mb-4">Informations générales</h5>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormInput
                    label="Numéro de chambre"
                    name="numeroChambre"
                    value={formData.numeroChambre || ''}
                    onChange={handleChange}
                    required
                    error={errors.numeroChambre}
                    placeholder="ex: 101A"
                  />
                  <FormSelect
                    label="Type de chambre"
                    name="typeChambre"
                    value={formData.typeChambre || ''}
                    onChange={handleChange}
                    options={typeOptions}
                    required
                    error={errors.typeChambre}
                  />
                  <FormInput
                    label="Étage"
                    name="etage"
                    type="number"
                    value={formData.etage !== null ? formData.etage.toString() : ''}
                    onChange={handleChange}
                    placeholder="0 pour RDC"
                  />
                  <FormInput
                    label="Bâtiment"
                    name="batiment"
                    value={formData.batiment || ''}
                    onChange={handleChange}
                    placeholder="A, B, Principal, etc."
                  />
                  <FormSelect
                    label="Statut"
                    name="statut"
                    value={formData.statut || ''}
                    onChange={handleChange}
                    options={statutOptions}
                    required
                    error={errors.statut}
                  />
                  <FormInput
                    label="Prix par jour (USD)"
                    name="prixJour"
                    type="number"
                    step="0.01"
                    value={formData.prixJour !== null ? formData.prixJour.toString() : ''}
                    onChange={handleChange}
                    icon={<FaDollarSign />}
                    placeholder="0.00"
                  />
                  <div className="md:col-span-2">
                    <SpecialiteSearchSelect
                      value={formData.idSpecialite || null}
                      onChange={handleSpecialiteChange}
                      error={errors.idSpecialite}
                    />
                  </div>
                  <div className="md:col-span-2">
                    <FormInput
                      label="Équipements"
                      name="equipements"
                      value={formData.equipements || ''}
                      onChange={handleChange}
                      placeholder="Climatisation, lit médicalisé, etc."
                    />
                  </div>
                </div>
              </div>

              {/* Équipements checkbox */}
              <div>
                <h5 className="text-lg font-semibold text-indigo-600 mb-4">Équipements</h5>
                <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
                  <label className="flex items-center gap-2 text-sm">
                    <input type="checkbox" name="telephone" checked={formData.telephone || false} onChange={handleChange} />
                    Téléphone
                  </label>
                  <label className="flex items-center gap-2 text-sm">
                    <input type="checkbox" name="television" checked={formData.television || false} onChange={handleChange} />
                    Télévision
                  </label>
                  <label className="flex items-center gap-2 text-sm">
                    <input type="checkbox" name="wifi" checked={formData.wifi || false} onChange={handleChange} />
                    WiFi
                  </label>
                  <label className="flex items-center gap-2 text-sm">
                    <input type="checkbox" name="salleBainPrivee" checked={formData.salleBainPrivee || false} onChange={handleChange} />
                    Salle de bain privée
                  </label>
                  <label className="flex items-center gap-2 text-sm">
                    <input type="checkbox" name="accessibiliteHandicape" checked={formData.accessibiliteHandicape || false} onChange={handleChange} />
                    Accessible handicapés
                  </label>
                </div>
              </div>

              {/* Notes */}
              <div>
                <h5 className="text-lg font-semibold text-indigo-600 mb-4">Notes</h5>
                <FormTextarea
                  label=""
                  name="notes"
                  value={formData.notes || ''}
                  onChange={handleChange}
                  rows={3}
                  placeholder="Informations complémentaires..."
                />
              </div>
            </div>
          </div>

          {/* Colonne de droite (aucune info supplémentaire pour l'instant) */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-sm overflow-hidden sticky top-6">
              <div className="bg-gradient-to-r from-indigo-50 to-purple-50 px-6 py-3 border-b">
                <h5 className="font-semibold text-gray-800">Aide</h5>
              </div>
              <div className="p-6">
                <p className="text-sm text-gray-600">
                  Les champs marqués {"d'une étoile"} (*) sont obligatoires.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Boutons en bas */}
        <div className="flex justify-end gap-4 mt-8">
          <button
            type="button"
            onClick={() => router.push('/hospitalisations/chambres')}
            className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition"
          >
            <FaTimes className="inline mr-1" /> Annuler
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition disabled:opacity-50 flex items-center gap-2"
          >
            {loading ? (
              <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div> En cours...</>
            ) : (
              <><FaSave /> {isEditing ? 'Mettre à jour' : 'Créer'}</>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ChambreForm;