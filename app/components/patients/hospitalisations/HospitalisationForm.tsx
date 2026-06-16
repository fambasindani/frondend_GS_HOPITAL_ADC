'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import { FaUserMd, FaCalendarAlt, FaClipboardList, FaProcedures, FaHeartbeat, FaFileAlt, FaArrowLeft } from 'react-icons/fa';

import { FormInput } from '@/app/components/common/FormInput';
import { FormSelect } from '@/app/components/common/FormSelect';
import { FormTextarea } from '@/app/components/common/FormTextarea';
import { PatientSearchSelect } from '@/app/components/common/PatientSearchSelect';
import { MedecinSearchSelect } from '@/app/components/common/MedecinSearchSelect';
import { chambreService } from '@/app/services/chambreService';
import { hospitalisationService } from '@/app/services/hospitalisationService';
import { HospitalisationCreate, ModeEntreeHospitalisation, ModeSortieHospitalisation, StatutHospitalisation } from '@/app/types/hospitalisation';
import { Chambre } from '@/app/types/chambre';
import Loading from '@/app/ui/Loading';

const modeEntreeOptions = Object.values(ModeEntreeHospitalisation).map(m => ({ value: m, label: m }));
const statutOptions = Object.values(StatutHospitalisation).map(s => ({ value: s, label: s }));
const modeSortieOptions = Object.values(ModeSortieHospitalisation).map(m => ({ value: m, label: m }));

interface HospitalisationFormProps {
  initialData?: HospitalisationCreate & { idHospitalisation?: number };
  isEditing?: boolean;
}

export default function HospitalisationForm({ initialData, isEditing = false }: HospitalisationFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [chambres, setChambres] = useState<Chambre[]>([]);
  const [formData, setFormData] = useState<Partial<HospitalisationCreate>>({
    numeroAdmission: '',
    idPatient: null,
    idChambre: null,
    idMedecinResponsable: null,
    dateAdmission: new Date().toISOString().slice(0, 16),
    dateSortie: null,
    motifAdmission: '',
    modeEntree: ModeEntreeHospitalisation.Urgences,
    provenance: '',
    diagnosticPrincipal: '',
    traitementsEnCours: '',
    examensRealises: '',
    regimeAlimentaire: '',
    consignesParticulieres: '',
    statut: StatutHospitalisation.En_cours,
    notesSortie: '',
    modeSortie: null,
    destinationSortie: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (initialData) {
      setFormData({
        numeroAdmission: initialData.numeroAdmission || '',
        idPatient: initialData.idPatient,
        idChambre: initialData.idChambre,
        idMedecinResponsable: initialData.idMedecinResponsable,
        dateAdmission: initialData.dateAdmission ? new Date(initialData.dateAdmission).toISOString().slice(0, 16) : '',
        dateSortie: initialData.dateSortie ? new Date(initialData.dateSortie).toISOString().slice(0, 16) : null,
        motifAdmission: initialData.motifAdmission || '',
        modeEntree: initialData.modeEntree || ModeEntreeHospitalisation.Urgences,
        provenance: initialData.provenance || '',
        diagnosticPrincipal: initialData.diagnosticPrincipal || '',
        traitementsEnCours: initialData.traitementsEnCours || '',
        examensRealises: initialData.examensRealises || '',
        regimeAlimentaire: initialData.regimeAlimentaire || '',
        consignesParticulieres: initialData.consignesParticulieres || '',
        statut: initialData.statut || StatutHospitalisation.En_cours,
        notesSortie: initialData.notesSortie || '',
        modeSortie: initialData.modeSortie || null,
        destinationSortie: initialData.destinationSortie || '',
      });
    }
  }, [initialData]);

  useEffect(() => {
    chambreService.getAll(1, 1000).then(res => setChambres(res.items)).catch(console.error);
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const handlePatientChange = (id: number | null) => {
    setFormData(prev => ({ ...prev, idPatient: id }));
    if (errors.idPatient) setErrors(prev => ({ ...prev, idPatient: '' }));
  };
  const handleMedecinChange = (id: number | null) => {
    setFormData(prev => ({ ...prev, idMedecinResponsable: id }));
    if (errors.idMedecinResponsable) setErrors(prev => ({ ...prev, idMedecinResponsable: '' }));
  };

  const validate = () => {
    const err: Record<string, string> = {};
    if (!formData.idPatient) err.idPatient = 'Patient requis';
    if (!formData.idMedecinResponsable) err.idMedecinResponsable = 'Médecin responsable requis';
    if (!formData.motifAdmission?.trim()) err.motifAdmission = 'Motif requis';
    if (!formData.dateAdmission) err.dateAdmission = 'Date d\'admission requise';
    setErrors(err);
    return Object.keys(err).length === 0;
  };

const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  if (!validate()) return;
  setLoading(true);
  try {
    const dataToSend = {
      ...formData,
      dateAdmission: new Date(formData.dateAdmission!).toISOString(),
      dateSortie: formData.dateSortie ? new Date(formData.dateSortie).toISOString() : null,
      idPatient: Number(formData.idPatient),
      idMedecinResponsable: Number(formData.idMedecinResponsable),
      idChambre: formData.idChambre ? Number(formData.idChambre) : null,
    };
    // 🔥 Supprimer le champ s'il est vide (pour que le backend le génère)
    if (dataToSend.numeroAdmission === '') {
      delete dataToSend.numeroAdmission;
    }
    console.log('Payload envoyé :', dataToSend); // Vérification
    if (isEditing && initialData?.idHospitalisation) {
      await hospitalisationService.update(initialData.idHospitalisation, dataToSend);
      toast.success('Hospitalisation mise à jour');
    } else {
      await hospitalisationService.create(dataToSend as HospitalisationCreate);
      toast.success('Admission enregistrée');
    }
    router.push('/patients/hospitalisations');
  } catch (error: any) {
    console.error('Erreur détaillée :', error.response?.data);
    toast.error(error.response?.data?.message || 'Erreur');
  } finally {
    setLoading(false);
  }
};

  if (loading) return <Loading />;

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="flex items-center gap-4 mb-6">
        <button onClick={() => router.push('/patients/hospitalisations')} className="flex items-center gap-2 text-gray-600 hover:text-indigo-600">
          <FaArrowLeft /> Retour
        </button>
        <h1 className="text-2xl font-bold text-gray-800">
          {isEditing ? 'Modifier l\'hospitalisation' : 'Nouvelle hospitalisation'}
        </h1>
      </div>

      <form onSubmit={handleSubmit} noValidate className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-xl shadow-sm p-6 space-y-8">
              {/* Admission */}
              <div>
                <h5 className="text-lg font-semibold text-indigo-600 flex items-center gap-2 mb-4">
                  <FaClipboardList /> Admission
                </h5>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <PatientSearchSelect
                    value={formData.idPatient}
                    onChange={handlePatientChange}
                    error={errors.idPatient}
                    required
                  />
                  <MedecinSearchSelect
                    value={formData.idMedecinResponsable}
                    onChange={handleMedecinChange}
                    error={errors.idMedecinResponsable}
                    required
                  />
                  <FormInput
                    label="Numéro admission"
                    name="numeroAdmission"
                    value={formData.numeroAdmission || ''}
                    onChange={handleChange}
                    placeholder="Auto-généré si vide"
                  />
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Chambre</label>
                    <select
                      name="idChambre"
                      value={formData.idChambre || ''}
                      onChange={handleChange}
                      className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm py-2"
                    >
                      <option value="">Aucune</option>
                      {chambres.map(c => (
                        <option key={c.idChambre} value={c.idChambre}>
                          {c.numeroChambre} - {c.typeChambre}
                        </option>
                      ))}
                    </select>
                  </div>
                  <FormInput
                    label="Date d'admission"
                    name="dateAdmission"
                    type="datetime-local"
                    value={formData.dateAdmission || ''}
                    onChange={handleChange}
                    required
                    error={errors.dateAdmission}
                    icon={<FaCalendarAlt />}
                  />
                  <FormInput
                    label="Date de sortie"
                    name="dateSortie"
                    type="datetime-local"
                    value={formData.dateSortie || ''}
                    onChange={handleChange}
                  />
                  <FormSelect
                    label="Mode d'entrée"
                    name="modeEntree"
                    value={formData.modeEntree || ''}
                    onChange={handleChange}
                    options={modeEntreeOptions}
                  />
                  <FormInput
                    label="Provenance"
                    name="provenance"
                    value={formData.provenance || ''}
                    onChange={handleChange}
                  />
                </div>
              </div>

              {/* Médical */}
              <div>
                <h5 className="text-lg font-semibold text-indigo-600 flex items-center gap-2 mb-4">
                  <FaHeartbeat /> Informations médicales
                </h5>
                <div className="grid grid-cols-1 gap-4">
                  <FormTextarea
                    label="Motif d'admission"
                    name="motifAdmission"
                    value={formData.motifAdmission || ''}
                    onChange={handleChange}
                    rows={2}
                    required
                    error={errors.motifAdmission}
                  />
                  <FormTextarea
                    label="Diagnostic principal"
                    name="diagnosticPrincipal"
                    value={formData.diagnosticPrincipal || ''}
                    onChange={handleChange}
                    rows={2}
                  />
                  <FormTextarea
                    label="Traitements en cours"
                    name="traitementsEnCours"
                    value={formData.traitementsEnCours || ''}
                    onChange={handleChange}
                    rows={2}
                  />
                  <FormTextarea
                    label="Examens réalisés"
                    name="examensRealises"
                    value={formData.examensRealises || ''}
                    onChange={handleChange}
                    rows={2}
                  />
                  <FormInput
                    label="Régime alimentaire"
                    name="regimeAlimentaire"
                    value={formData.regimeAlimentaire || ''}
                    onChange={handleChange}
                  />
                  <FormTextarea
                    label="Consignes particulières"
                    name="consignesParticulieres"
                    value={formData.consignesParticulieres || ''}
                    onChange={handleChange}
                    rows={2}
                  />
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormSelect
                      label="Statut"
                      name="statut"
                      value={formData.statut || ''}
                      onChange={handleChange}
                      options={statutOptions}
                    />
                    <FormSelect
                      label="Mode de sortie"
                      name="modeSortie"
                      value={formData.modeSortie || ''}
                      onChange={handleChange}
                      options={modeSortieOptions}
                    />
                    <FormInput
                      label="Destination sortie"
                      name="destinationSortie"
                      value={formData.destinationSortie || ''}
                      onChange={handleChange}
                    />
                  </div>
                  <FormTextarea
                    label="Notes de sortie"
                    name="notesSortie"
                    value={formData.notesSortie || ''}
                    onChange={handleChange}
                    rows={2}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Colonne notes (optionnelle) */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-sm overflow-hidden sticky top-6">
              <div className="bg-gradient-to-r from-indigo-50 to-purple-50 px-6 py-3 border-b">
                <h5 className="font-semibold text-gray-800 flex items-center gap-2">
                  <FaFileAlt /> Informations complémentaires
                </h5>
              </div>
              <div className="p-6">
                <FormTextarea
                  name="notes"
                  value=""
                  onChange={() => { }}
                  rows={4}
                  placeholder="Informations complémentaires..."
                />
                <div className="mt-4 p-3 bg-blue-50 rounded-md text-xs text-blue-700">
                  Les champs marqués d'une étoile (*) sont obligatoires.
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-4 mt-8">
          <button
            type="button"
            onClick={() => router.push('/patients/hospitalisations')}
            className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition"
          >
            Annuler
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition disabled:opacity-50 flex items-center gap-2"
          >
            {loading ? (
              <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div> En cours...</>
            ) : (
              <><FaUserMd /> {isEditing ? 'Mettre à jour' : 'Créer'}</>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}