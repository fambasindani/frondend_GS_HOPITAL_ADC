'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import { FaSave, FaArrowLeft, FaPlus, FaTrash } from 'react-icons/fa';
import { FormInput } from '../../common/FormInput';
import { FormSelect } from '../../common/FormSelect';
import { FormTextarea } from '../../common/FormTextarea';
import { FournisseurSearchSelect } from '../../common/FournisseurSearchSelect';
import { MedicamentSearchSelect } from '../../common/MedicamentSearchSelect';
import { commandeService } from '@/app/services/commandeService';
import { CommandeCreate, StatutCommandeFournisseur, DetailCommande } from '@/app/types/commande';
import Loading from '@/app/ui/Loading';

const statutOptions = Object.values(StatutCommandeFournisseur).map(s => ({ value: s, label: s }));

interface Props {
  initialData?: CommandeCreate & { idCommande?: number };
  isEditing?: boolean;
}

export default function CommandeForm({ initialData, isEditing = false }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<CommandeCreate>({
    numeroCommande: '',
    idFournisseur: 0,
    dateLivraisonPrevue: null,
    dateLivraisonReelle: null,
    statut: StatutCommandeFournisseur.En_attente,
    montantTotal: null,
    modePaiement: '',
    paiementEffectue: false,
    notes: '',
    commandePar: null,
    details: []
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [newDetail, setNewDetail] = useState<DetailCommande>({
    idMedicament: 0,
    quantiteCommandee: 1,
    prixUnitaire: 0,
    remise: 0
  });

  useEffect(() => {
    if (initialData) {
      setFormData({
        numeroCommande: initialData.numeroCommande || '',
        idFournisseur: initialData.idFournisseur,
        dateLivraisonPrevue: initialData.dateLivraisonPrevue?.slice(0, 16) || null,
        dateLivraisonReelle: initialData.dateLivraisonReelle?.slice(0, 16) || null,
        statut: initialData.statut,
        montantTotal: initialData.montantTotal,
        modePaiement: initialData.modePaiement || '',
        paiementEffectue: initialData.paiementEffectue,
        notes: initialData.notes || '',
        commandePar: initialData.commandePar,
        details: initialData.details || []
      });
    } else {
      setFormData({
        numeroCommande: '',
        idFournisseur: 0,
        dateLivraisonPrevue: null,
        dateLivraisonReelle: null,
        statut: StatutCommandeFournisseur.En_attente,
        montantTotal: null,
        modePaiement: '',
        paiementEffectue: false,
        notes: '',
        commandePar: null,
        details: []
      });
      setNewDetail({ idMedicament: 0, quantiteCommandee: 1, prixUnitaire: 0, remise: 0 });
    }
    setErrors({});
  }, [initialData]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    let newValue: any = value;
    if (type === 'number') newValue = value === '' ? null : Number(value);
    if (type === 'checkbox') newValue = (e.target as HTMLInputElement).checked;
    setFormData(prev => ({ ...prev, [name]: newValue }));
  };

  const handleFournisseurChange = (id: number | null) => {
    setFormData(prev => ({ ...prev, idFournisseur: id || 0 }));
  };

  const addDetail = () => {
    if (!newDetail.idMedicament) {
      toast.error('Sélectionnez un médicament');
      return;
    }
    if (newDetail.quantiteCommandee <= 0) {
      toast.error('Quantité positive requise');
      return;
    }
    if (newDetail.prixUnitaire <= 0) {
      toast.error('Prix unitaire positif requis');
      return;
    }
    setFormData(prev => ({
      ...prev,
      details: [...prev.details, { ...newDetail }]
    }));
    setNewDetail({ idMedicament: 0, quantiteCommandee: 1, prixUnitaire: 0, remise: 0 });
  };

  const removeDetail = (index: number) => {
    setFormData(prev => ({
      ...prev,
      details: prev.details.filter((_, i) => i !== index)
    }));
  };

  const updateDetail = (index: number, field: keyof DetailCommande, value: any) => {
    const updated = [...formData.details];
    updated[index] = { ...updated[index], [field]: value };
    setFormData(prev => ({ ...prev, details: updated }));
  };

  const calculateTotal = () => {
    let total = 0;
    formData.details.forEach(d => {
      const prix = d.prixUnitaire || 0;
      const qte = d.quantiteCommandee || 0;
      const remise = d.remise || 0;
      total += prix * qte * (1 - remise / 100);
    });
    return total.toFixed(2);
  };

  const validate = () => {
    const err: Record<string, string> = {};
    if (!formData.idFournisseur) err.idFournisseur = 'Fournisseur requis';
    if (formData.details.length === 0) err.details = 'Au moins un médicament requis';
    setErrors(err);
    return Object.keys(err).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const payload = {
        ...formData,
        montantTotal: parseFloat(calculateTotal()),
        details: formData.details.map(d => ({
          idMedicament: d.idMedicament,
          quantiteCommandee: d.quantiteCommandee,
          prixUnitaire: d.prixUnitaire,
          remise: d.remise || 0
        }))
      };
      if (isEditing && initialData?.idCommande) {
        await commandeService.update(initialData.idCommande, payload);
        toast.success('Commande modifiée');
      } else {
        await commandeService.create(payload);
        toast.success('Commande créée');
      }
      router.push('/pharmacie/commandes');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Erreur');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Loading />;

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center gap-4 mb-6">
          <button onClick={() => router.push('/pharmacie/commandes')} className="flex items-center gap-2 text-gray-600 hover:text-indigo-600">
            <FaArrowLeft /> Retour
          </button>
          <h1 className="text-2xl font-bold text-gray-800">{isEditing ? 'Modifier la commande' : 'Nouvelle commande'}</h1>
        </div>

        <form onSubmit={handleSubmit} noValidate className="bg-white rounded-xl shadow-lg p-6 space-y-6">
          {/* Informations générales */}
          <div>
            <h5 className="text-lg font-semibold text-indigo-600 mb-4">Informations générales</h5>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <FournisseurSearchSelect
                value={formData.idFournisseur}
                onChange={handleFournisseurChange}
                error={errors.idFournisseur}
                required
                label="Fournisseur"
              />
              <FormInput
                label="Numéro commande"
                name="numeroCommande"
                value={formData.numeroCommande}
                onChange={handleChange}
                placeholder="Auto-généré si vide"
              />
              <FormSelect
                label="Statut"
                name="statut"
                value={formData.statut}
                onChange={handleChange}
                options={statutOptions}
              />
              <FormInput
                label="Date livraison prévue"
                name="dateLivraisonPrevue"
                type="datetime-local"
                value={formData.dateLivraisonPrevue || ''}
                onChange={handleChange}
              />
              <FormInput
                label="Date livraison réelle"
                name="dateLivraisonReelle"
                type="datetime-local"
                value={formData.dateLivraisonReelle || ''}
                onChange={handleChange}
              />
              <FormInput
                label="Mode paiement"
                name="modePaiement"
                value={formData.modePaiement || ''}
                onChange={handleChange}
              />
              <div className="flex items-center pt-6">
                <input
                  type="checkbox"
                  id="paiementEffectue"
                  name="paiementEffectue"
                  checked={formData.paiementEffectue}
                  onChange={handleChange}
                  className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                />
                <label htmlFor="paiementEffectue" className="ml-2 text-sm text-gray-700">Paiement effectué</label>
              </div>
            </div>
          </div>

          {/* Médicaments commandés */}
          <div className="border-t pt-6">
            <h5 className="text-lg font-semibold text-indigo-600 mb-4">Médicaments commandés</h5>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-5 gap-3 items-end">
                <div className="md:col-span-2">
                  <MedicamentSearchSelect
                    value={newDetail.idMedicament}
                    onChange={(id) => setNewDetail(prev => ({ ...prev, idMedicament: id || 0 }))}
                    placeholder="Médicament"
                  />
                </div>
                <FormInput
                  type="number"
                  label="Quantité"
                  value={newDetail.quantiteCommandee}
                  onChange={(e) => setNewDetail(prev => ({ ...prev, quantiteCommandee: parseInt(e.target.value) || 0 }))}
                />
                <FormInput
                  type="number"
                  step="0.01"
                  label="Prix unitaire ($)"
                  value={newDetail.prixUnitaire}
                  onChange={(e) => setNewDetail(prev => ({ ...prev, prixUnitaire: parseFloat(e.target.value) || 0 }))}
                />
                <FormInput
                  type="number"
                  step="0.1"
                  label="Remise (%)"
                  value={newDetail.remise}
                  onChange={(e) => setNewDetail(prev => ({ ...prev, remise: parseFloat(e.target.value) || 0 }))}
                />
                <button
                  type="button"
                  onClick={addDetail}
                  className="bg-indigo-600 text-white px-4 py-2 rounded-lg flex items-center justify-center gap-1"
                >
                  <FaPlus /> Ajouter
                </button>
              </div>

              {formData.details.length > 0 && (
                <div className="overflow-x-auto mt-4">
                  <table className="min-w-full divide-y divide-gray-200 text-sm">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Médicament</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Qté</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Prix unit. ($)</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Remise</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Total ($)</th>
                        <th className="px-4 py-2"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {formData.details.map((d, idx) => (
                        <tr key={idx}>
                          <td className="px-4 py-2">{d.medicamentNom || `ID ${d.idMedicament}`}</td>
                          <td className="px-4 py-2">
                            <input
                              type="number"
                              value={d.quantiteCommandee}
                              onChange={e => updateDetail(idx, 'quantiteCommandee', parseInt(e.target.value))}
                              className="w-20 border rounded p-1 text-sm"
                            />
                          </td>
                          <td className="px-4 py-2">
                            <input
                              type="number"
                              step="0.01"
                              value={d.prixUnitaire}
                              onChange={e => updateDetail(idx, 'prixUnitaire', parseFloat(e.target.value))}
                              className="w-24 border rounded p-1 text-sm"
                            />
                          </td>
                          <td className="px-4 py-2">
                            <input
                              type="number"
                              step="0.1"
                              value={d.remise || 0}
                              onChange={e => updateDetail(idx, 'remise', parseFloat(e.target.value))}
                              className="w-20 border rounded p-1 text-sm"
                            />
                          </td>
                          <td className="px-4 py-2">
                            ${((d.prixUnitaire * d.quantiteCommandee * (1 - (d.remise || 0) / 100)).toFixed(2))}
                          </td>
                          <td className="px-4 py-2">
                            <button type="button" onClick={() => removeDetail(idx)} className="text-red-500 hover:text-red-700">
                              <FaTrash />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              {errors.details && <p className="text-red-600 text-sm">{errors.details}</p>}
              <div className="text-right font-semibold text-lg pt-2">
                Montant total : <span className="text-indigo-600">${calculateTotal()}</span>
              </div>
            </div>
          </div>

          <FormTextarea
            label="Notes"
            name="notes"
            value={formData.notes || ''}
            onChange={handleChange}
            rows={3}
            placeholder="Informations complémentaires..."
          />

          <div className="flex justify-end gap-3 pt-4">
            <button type="button" onClick={() => router.push('/pharmacie/commandes')} className="border border-gray-300 px-6 py-2 rounded-lg text-gray-700 hover:bg-gray-50">
              Annuler
            </button>
            <button type="submit" disabled={loading} className="bg-indigo-600 text-white px-6 py-2 rounded-lg flex items-center gap-2 disabled:opacity-50">
              <FaSave /> {loading ? 'Enregistrement...' : (isEditing ? 'Mettre à jour' : 'Créer')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}