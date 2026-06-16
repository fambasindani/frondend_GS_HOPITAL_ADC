'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import { FaSave, FaArrowLeft, FaUserMd, FaUserInjured, FaCalendarAlt, FaPlus, FaTrash, FaSearch, FaPen } from 'react-icons/fa';
import { FormInput } from '../common/FormInput';
import { FormSelect } from '../common/FormSelect';
import { FormTextarea } from '../common/FormTextarea';
import { PatientSearchSelect } from '../common/PatientSearchSelect';
import { MedecinSearchSelect } from '../common/MedecinSearchSelect';
import { MedicamentSearchSelect } from '../common/MedicamentSearchSelect';
import { prescriptionService } from '@/app/services/prescriptionService';
import { TypePrescription, StatutPrescription, PrescriptionCreate, PrescriptionMedicament } from '@/app/types/prescription';

const typeOptions = Object.values(TypePrescription).map(t => ({ value: t, label: t }));
const statutOptions = Object.values(StatutPrescription).map(s => ({ value: s, label: s }));

interface Props {
  initialData?: PrescriptionCreate & { idPrescription?: number };
  isEditing?: boolean;
}

interface MedicamentLine {
  id?: number;
  nomLibre?: string;
  posologie: string;
  dureeTraitement: string;
  quantitePrescrite: number;
  instructions: string;
  isCustom: boolean;
}

export default function PrescriptionForm({ initialData, isEditing = false }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<PrescriptionCreate>({
    idPatient: 0,
    idMedecin: 0,
    datePrescription: new Date().toISOString().slice(0, 16),
    typePrescription: TypePrescription.Medicament,
    description: '',
    instructions: '',
    urgente: false,
    statut: StatutPrescription.Active,
    idConsultation: null,
    idHospitalisation: null,
    dateDebut: null,
    dateFin: null,
    notesComplementaires: '',
    prescriptionsMedicaments: []
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [medicaments, setMedicaments] = useState<MedicamentLine[]>([]);
  const [newMedicament, setNewMedicament] = useState<MedicamentLine>({
    id: undefined,
    nomLibre: '',
    posologie: '',
    dureeTraitement: '',
    quantitePrescrite: 1,
    instructions: '',
    isCustom: false
  });
  const [customMode, setCustomMode] = useState(false);

  useEffect(() => {
    if (initialData) {
      setFormData({
        ...initialData,
        datePrescription: initialData.datePrescription?.slice(0, 16) || '',
        prescriptionsMedicaments: initialData.prescriptionsMedicaments || []
      });
      if (initialData.prescriptionsMedicaments) {
        const mapped = initialData.prescriptionsMedicaments.map(m => ({
          id: m.idMedicament,
          nomLibre: m.medicamentNom || '',
          posologie: m.posologie,
          dureeTraitement: m.dureeTraitement || '',
          quantitePrescrite: m.quantitePrescrite,
          instructions: m.instructions || '',
          isCustom: !m.idMedicament
        }));
        setMedicaments(mapped);
      }
    }
  }, [initialData]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
      setFormData(prev => ({ ...prev, [name]: (e.target as HTMLInputElement).checked }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handlePatientChange = (id: number | null) => setFormData(prev => ({ ...prev, idPatient: id || 0 }));
  const handleMedecinChange = (id: number | null) => setFormData(prev => ({ ...prev, idMedecin: id || 0 }));

  const validate = () => {
    const err: Record<string, string> = {};
    if (!formData.idPatient) err.idPatient = 'Patient requis';
    if (!formData.idMedecin) err.idMedecin = 'Médecin requis';
    if (!formData.datePrescription) err.datePrescription = 'Date requise';
    if (!formData.description?.trim()) err.description = 'Description requise';
    if (formData.typePrescription === TypePrescription.Medicament) {
      if (medicaments.length === 0) err.medicaments = 'Au moins un médicament est requis';
      for (let i = 0; i < medicaments.length; i++) {
        const m = medicaments[i];
        if (m.isCustom && !m.nomLibre?.trim()) err[`med_${i}`] = 'Nom du médicament requis';
        else if (!m.isCustom && !m.id) err[`med_${i}`] = 'Médicament non sélectionné';
        if (!m.posologie) err[`poso_${i}`] = 'Posologie requise';
      }
    }
    setErrors(err);
    return Object.keys(err).length === 0;
  };

  const handleAddMedicament = () => {
    if (customMode) {
      if (!newMedicament.nomLibre?.trim()) {
        toast.error('Veuillez saisir un nom de médicament');
        return;
      }
    } else {
      if (!newMedicament.id) {
        toast.error('Veuillez sélectionner un médicament');
        return;
      }
    }
    if (!newMedicament.posologie) {
      toast.error('La posologie est requise');
      return;
    }
    setMedicaments(prev => [...prev, { ...newMedicament }]);
    setNewMedicament({
      id: undefined,
      nomLibre: '',
      posologie: '',
      dureeTraitement: '',
      quantitePrescrite: 1,
      instructions: '',
      isCustom: false
    });
    setCustomMode(false);
  };

  const handleRemoveMedicament = (index: number) => {
    setMedicaments(prev => prev.filter((_, i) => i !== index));
  };

  const handleMedicamentSelect = (id: number, nom: string) => {
    setNewMedicament({
      id: id,
      nomLibre: nom,
      posologie: '',
      dureeTraitement: '',
      quantitePrescrite: 1,
      instructions: '',
      isCustom: false
    });
    setCustomMode(false);
  };

  const toggleCustomMode = () => {
    setCustomMode(!customMode);
    setNewMedicament({
      id: undefined,
      nomLibre: '',
      posologie: '',
      dureeTraitement: '',
      quantitePrescrite: 1,
      instructions: '',
      isCustom: !customMode
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const payload = {
        ...formData,
        datePrescription: new Date(formData.datePrescription).toISOString(),
        dateDebut: formData.dateDebut ? new Date(formData.dateDebut).toISOString() : null,
        dateFin: formData.dateFin ? new Date(formData.dateFin).toISOString() : null,
        prescriptionsMedicaments: formData.typePrescription === TypePrescription.Medicament
          ? medicaments.map(m => ({
              idMedicament: m.id || 0,
              medicamentNom: m.nomLibre,
              posologie: m.posologie,
              dureeTraitement: m.dureeTraitement,
              quantitePrescrite: m.quantitePrescrite,
              instructions: m.instructions,
              isCustom: m.isCustom
            }))
          : undefined
      };
      if (isEditing && initialData?.idPrescription) {
        await prescriptionService.update(initialData.idPrescription, payload);
        toast.success('Prescription modifiée');
      } else {
        await prescriptionService.create(payload);
        toast.success('Prescription créée');
      }
      router.push('/prescriptions');
    } catch (error) {
      toast.error('Erreur');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center gap-4 mb-6">
          <button onClick={() => router.back()} className="flex items-center gap-2 text-gray-600 hover:text-indigo-600">
            <FaArrowLeft /> Retour
          </button>
          <h1 className="text-2xl font-bold">{isEditing ? 'Modifier prescription' : 'Nouvelle prescription'}</h1>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-6 space-y-6">
          {/* Patient et Médecin */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <PatientSearchSelect value={formData.idPatient} onChange={handlePatientChange} error={errors.idPatient} required />
            <MedecinSearchSelect value={formData.idMedecin} onChange={handleMedecinChange} error={errors.idMedecin} required />
          </div>

          {/* Date, Type, Statut, Urgence */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <FormInput label="Date de prescription" name="datePrescription" type="datetime-local" value={formData.datePrescription} onChange={handleChange} required error={errors.datePrescription} icon={<FaCalendarAlt />} />
            <FormSelect label="Type" name="typePrescription" value={formData.typePrescription} onChange={handleChange} options={typeOptions} />
            <FormSelect label="Statut" name="statut" value={formData.statut} onChange={handleChange} options={statutOptions} />
            <div className="flex items-center pt-6">
              <input type="checkbox" id="urgente" name="urgente" checked={formData.urgente} onChange={handleChange} className="h-4 w-4 rounded border-gray-300 text-indigo-600" />
              <label htmlFor="urgente" className="ml-2 text-sm">Urgente</label>
            </div>
          </div>

          {/* Description et Instructions */}
          <FormTextarea label="Description" name="description" value={formData.description} onChange={handleChange} rows={3} required error={errors.description} />
          <FormTextarea label="Instructions" name="instructions" value={formData.instructions || ''} onChange={handleChange} rows={2} />

          {/* Section médicaments si type = Médicament */}
          {formData.typePrescription === TypePrescription.Medicament && (
            <div className="border-t border-gray-200 pt-4">
              <h3 className="text-lg font-semibold mb-3">Médicaments prescrits</h3>
              <div className="space-y-4">
                {/* Ligne d'ajout */}
                <div className="bg-gray-50 p-4 rounded-lg space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-700">Ajouter un médicament</span>
                    <button type="button" onClick={toggleCustomMode} className="text-xs text-indigo-600 hover:text-indigo-800 flex items-center gap-1">
                      {customMode ? <FaSearch /> : <FaPen />} {customMode ? 'Utiliser la pharmacie' : 'Saisie libre'}
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-6 gap-3 items-end">
                    {customMode ? (
                      <input
                        type="text"
                        placeholder="Nom du médicament (libre)"
                        value={newMedicament.nomLibre || ''}
                        onChange={e => setNewMedicament(prev => ({ ...prev, nomLibre: e.target.value, isCustom: true }))}
                        className="col-span-2 border rounded-md p-2"
                      />
                    ) : (
                      <div className="col-span-2">
                        <MedicamentSearchSelect
                          value={newMedicament.id || null}
                          onChange={(id, nom) => id && handleMedicamentSelect(id, nom || '')}
                          placeholder="Rechercher un médicament..."
                        />
                      </div>
                    )}
                    <input
                      type="text"
                      placeholder="Posologie *"
                      value={newMedicament.posologie}
                      onChange={e => setNewMedicament(prev => ({ ...prev, posologie: e.target.value }))}
                      className="border rounded-md p-2"
                    />
                    <input
                      type="text"
                      placeholder="Durée"
                      value={newMedicament.dureeTraitement}
                      onChange={e => setNewMedicament(prev => ({ ...prev, dureeTraitement: e.target.value }))}
                      className="border rounded-md p-2"
                    />
                    <input
                      type="number"
                      placeholder="Qté"
                      value={newMedicament.quantitePrescrite}
                      onChange={e => setNewMedicament(prev => ({ ...prev, quantitePrescrite: parseInt(e.target.value) || 1 }))}
                      className="border rounded-md p-2 w-24"
                    />
                    <button
                      type="button"
                      onClick={handleAddMedicament}
                      className="bg-indigo-600 text-white px-3 py-2 rounded-md flex items-center justify-center gap-1 h-10"
                    >
                      <FaPlus size={12} /> Ajouter
                    </button>
                  </div>
                  <input
                    type="text"
                    placeholder="Instructions spécifiques pour ce médicament"
                    value={newMedicament.instructions}
                    onChange={e => setNewMedicament(prev => ({ ...prev, instructions: e.target.value }))}
                    className="w-full border rounded-md p-2 mt-2"
                  />
                </div>

                {/* Tableau des médicaments ajoutés */}
                {medicaments.length > 0 && (
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200 text-sm">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 py-2 text-left">Médicament</th>
                          <th className="px-4 py-2 text-left">Posologie</th>
                          <th className="px-4 py-2 text-left">Durée</th>
                          <th className="px-4 py-2 text-left">Qté</th>
                          <th className="px-4 py-2 text-left">Instructions</th>
                          <th className="px-4 py-2"></th>
                        </tr>
                      </thead>
                      <tbody className="divide-y">
                        {medicaments.map((med, idx) => (
                          <tr key={idx}>
                            <td className="px-4 py-2">{med.isCustom ? med.nomLibre : `[${med.id}] ${med.nomLibre}`}</td>
                            <td className="px-4 py-2">{med.posologie}</td>
                            <td className="px-4 py-2">{med.dureeTraitement || '-'}</td>
                            <td className="px-4 py-2">{med.quantitePrescrite}</td>
                            <td className="px-4 py-2">{med.instructions || '-'}</td>
                            <td className="px-4 py-2">
                              <button type="button" onClick={() => handleRemoveMedicament(idx)} className="text-red-500 hover:text-red-700"><FaTrash /></button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
                {errors.medicaments && <p className="text-sm text-red-600 mt-2">{errors.medicaments}</p>}
              </div>
            </div>
          )}

          {/* Dates début/fin et notes */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormInput label="Date de début" name="dateDebut" type="datetime-local" value={formData.dateDebut || ''} onChange={handleChange} />
            <FormInput label="Date de fin" name="dateFin" type="datetime-local" value={formData.dateFin || ''} onChange={handleChange} />
          </div>
          <FormTextarea label="Notes complémentaires" name="notesComplementaires" value={formData.notesComplementaires || ''} onChange={handleChange} rows={2} />

          {/* Boutons */}
          <div className="flex justify-end gap-4 pt-4">
            <button type="button" onClick={() => router.back()} className="border border-gray-300 px-6 py-2 rounded-lg text-gray-700 hover:bg-gray-50">
              Annuler
            </button>
            <button type="submit" disabled={loading} className="bg-indigo-600 text-white px-6 py-2 rounded-lg flex items-center gap-2 hover:bg-indigo-500">
              <FaSave /> {loading ? 'Enregistrement...' : 'Enregistrer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}