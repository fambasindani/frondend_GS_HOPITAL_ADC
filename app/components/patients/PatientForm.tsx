'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { toast } from 'react-hot-toast';
import { FaUser, FaIdCard, FaPhone, FaBriefcase, FaHeart, FaFileAlt, FaArrowLeft, FaSave, FaUserMd, FaEnvelope, FaMapMarkerAlt, FaVenusMars, FaCalendarAlt } from 'react-icons/fa';
import { GroupeSanguinLabels, PatientCreate, SituationFamilialeLabels } from '@/app/types/patient';
import { patientService } from '@/app/services/patientService';
import Loading from '@/app/ui/Loading';
import { FormInput } from '../common/FormInput';
import { FormSelect } from '../common/FormSelect';
import { FormTextarea } from '../common/FormTextarea';






const PatientFormPage: React.FC = () => {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const isEditMode = !!params.id;

  const formatDateForInput = (dateString?: string | null): string => {
    if (!dateString) return '';
    if (dateString.includes('T')) return dateString.split('T')[0];
    return dateString;
  };

  const [formData, setFormData] = useState<PatientCreate>({
    numeroSecuriteSociale: '',
    nom: '',
    prenom: '',
    dateNaissance: new Date().toISOString().split('T')[0],
    lieuNaissance: '',
    genre: 'M',
    telephone: '',
    telephoneUrgent: '',
    email: '',
    adresse: '',
    profession: '',
    situationFamiliale: undefined,
    groupeSanguin: undefined,
    allergies: '',
    antecedentsMedicaux: '',
    antecedentsChirurgicaux: '',
    traitementHabituel: '',
    mutuelle: '',
    numeroMutuelle: '',
    personneContactNom: '',
    personneContactLien: '',
    personneContactTelephone: '',
    consentement: true,
  });

  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(isEditMode);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [validated, setValidated] = useState(false);

  useEffect(() => {
    if (isEditMode) {
      const fetchPatient = async () => {
        setInitialLoading(true);
        try {
          const patient = await patientService.getById(Number(params.id));
          setFormData({
            numeroSecuriteSociale: patient.numeroSecuriteSociale,
            nom: patient.nom,
            prenom: patient.prenom,
            dateNaissance: formatDateForInput(patient.dateNaissance) || new Date().toISOString().split('T')[0],
            lieuNaissance: patient.lieuNaissance || '',
            genre: patient.genre,
            telephone: patient.telephone || '',
            telephoneUrgent: patient.telephoneUrgent || '',
            email: patient.email || '',
            adresse: patient.adresse || '',
            profession: patient.profession || '',
            situationFamiliale: patient.situationFamiliale,
            groupeSanguin: patient.groupeSanguin,
            allergies: patient.allergies || '',
            antecedentsMedicaux: patient.antecedentsMedicaux || '',
            antecedentsChirurgicaux: patient.antecedentsChirurgicaux || '',
            traitementHabituel: patient.traitementHabituel || '',
            mutuelle: patient.mutuelle || '',
            numeroMutuelle: patient.numeroMutuelle || '',
            personneContactNom: patient.personneContactNom || '',
            personneContactLien: patient.personneContactLien || '',
            personneContactTelephone: patient.personneContactTelephone || '',
            consentement: patient.consentement,
          });
        } catch (error) {
          console.error(error);
          toast.error('Erreur lors du chargement du patient');
          router.push('/patients');
        } finally {
          setInitialLoading(false);
        }
      };
      fetchPatient();
    }
  }, [params.id, isEditMode, router]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
    if (type === 'checkbox') {
      setFormData(prev => ({ ...prev, [name]: (e.target as HTMLInputElement).checked }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!formData.numeroSecuriteSociale?.trim()) newErrors.numeroSecuriteSociale = 'Le numéro de sécurité sociale est requis';
    if (!formData.nom?.trim()) newErrors.nom = 'Le nom est requis';
    if (!formData.prenom?.trim()) newErrors.prenom = 'Le prénom est requis';
    if (!formData.dateNaissance) newErrors.dateNaissance = 'La date de naissance est requise';
    if (!formData.genre) newErrors.genre = 'Le genre est requis';
    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) newErrors.email = 'Email invalide';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const form = e.currentTarget as HTMLFormElement;
    if (form.checkValidity() === false) {
      setValidated(true);
      return;
    }
    if (!validateForm()) {
      toast.error('Veuillez corriger les erreurs');
      return;
    }
    setLoading(true);
    try {
      const dataToSend = {
        ...formData,
        telephone: formData.telephone || null,
        telephoneUrgent: formData.telephoneUrgent || null,
        email: formData.email || null,
        adresse: formData.adresse || null,
        profession: formData.profession || null,
        situationFamiliale: formData.situationFamiliale || null,
        groupeSanguin: formData.groupeSanguin || null,
        allergies: formData.allergies || null,
        antecedentsMedicaux: formData.antecedentsMedicaux || null,
        antecedentsChirurgicaux: formData.antecedentsChirurgicaux || null,
        traitementHabituel: formData.traitementHabituel || null,
        mutuelle: formData.mutuelle || null,
        numeroMutuelle: formData.numeroMutuelle || null,
        personneContactNom: formData.personneContactNom || null,
        personneContactLien: formData.personneContactLien || null,
        personneContactTelephone: formData.personneContactTelephone || null,
        dateNaissance: new Date(formData.dateNaissance).toISOString(),
        consentement: formData.consentement,
      };
      if (isEditMode && params.id) {
        await patientService.update(Number(params.id), { ...dataToSend, idPatient: Number(params.id) });
        toast.success('Patient mis à jour');
      } else {
        await patientService.create(dataToSend);
        toast.success('Patient créé');
      }
      router.push('/patients');
    } catch (error: any) {
      console.error(error);
      if (error.response?.data?.errors) {
        const newErrors: Record<string, string> = {};
        Object.keys(error.response.data.errors).forEach(key => {
          const fieldName = key.charAt(0).toLowerCase() + key.slice(1);
          newErrors[fieldName] = Array.isArray(error.response.data.errors[key])
            ? error.response.data.errors[key].join(', ')
            : error.response.data.errors[key];
        });
        setErrors(newErrors);
        toast.error('Veuillez corriger les erreurs');
      } else if (error.response?.data?.message) {
        toast.error(error.response.data.message);
      } else {
        toast.error(`Erreur lors de ${isEditMode ? 'la mise à jour' : 'la création'}`);
      }
    } finally {
      setLoading(false);
    }
  };

  if (initialLoading) return <Loading />;

  const situationOptions = [
    { value: '', label: 'Non renseignée' },
    ...Object.entries(SituationFamilialeLabels).map(([val, label]) => ({ value: val, label })),
  ];
  const groupeSanguinOptions = [
    { value: '', label: 'Non renseigné' },
    ...Object.entries(GroupeSanguinLabels).map(([val, label]) => ({ value: val, label })),
  ];

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="flex items-center gap-4 mb-6">
        <button onClick={() => router.push('/patients')} className="flex items-center gap-2 text-gray-600 hover:text-indigo-600">
          <FaArrowLeft /> Retour
        </button>
        <h1 className="text-2xl font-bold text-gray-800">{isEditMode ? 'Modifier le patient' : 'Nouveau patient'}</h1>
      </div>

      <form onSubmit={handleSubmit} noValidate className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-xl shadow-sm p-6 space-y-8">
              {/* Identité */}
              <div>
                <h5 className="text-lg font-semibold text-indigo-600 flex items-center gap-2 mb-4"><FaUser /> Identité</h5>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <FormInput
                    label="N° Sécurité Sociale"
                    name="numeroSecuriteSociale"
                    value={formData.numeroSecuriteSociale}
                    onChange={handleChange}
                    required
                    error={errors.numeroSecuriteSociale}
                    icon={<FaIdCard />}
                    placeholder="1 89 05 78 123 456 78"
                  />
                  <FormInput label="Nom" name="nom" value={formData.nom} onChange={handleChange} required error={errors.nom} icon={<FaUser />} />
                  <FormInput label="Prénom" name="prenom" value={formData.prenom} onChange={handleChange} required error={errors.prenom} icon={<FaUser />} />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                  <FormInput label="Date naissance" name="dateNaissance" type="date" value={formData.dateNaissance} onChange={handleChange} required error={errors.dateNaissance} icon={<FaCalendarAlt />} />
                  <FormInput label="Lieu naissance" name="lieuNaissance" value={formData.lieuNaissance} onChange={handleChange} icon={<FaMapMarkerAlt />} />
                  <FormSelect label="Genre" name="genre" value={formData.genre} onChange={handleChange} options={[{ value: 'M', label: 'Masculin' }, { value: 'F', label: 'Féminin' }]} required error={errors.genre} icon={<FaVenusMars />} />
                </div>
              </div>

              {/* Contact */}
              <div>
                <h5 className="text-lg font-semibold text-indigo-600 flex items-center gap-2 mb-4"><FaPhone /> Contact</h5>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <FormInput label="Téléphone" name="telephone" value={formData.telephone} onChange={handleChange} icon={<FaPhone />} />
                  <FormInput label="Téléphone urgent" name="telephoneUrgent" value={formData.telephoneUrgent} onChange={handleChange} icon={<FaPhone />} />
                  <FormInput label="Email" name="email" type="email" value={formData.email} onChange={handleChange} error={errors.email} icon={<FaEnvelope />} />
                </div>
                <FormInput label="Adresse" name="adresse" value={formData.adresse} onChange={handleChange} icon={<FaMapMarkerAlt />} className="mt-4" />
              </div>

              {/* Médical */}
              <div>
                <h5 className="text-lg font-semibold text-indigo-600 flex items-center gap-2 mb-4"><FaHeart /> Informations médicales</h5>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <FormSelect label="Groupe sanguin" name="groupeSanguin" value={formData.groupeSanguin ?? ''} onChange={handleChange} options={groupeSanguinOptions} />
                  <FormInput label="Allergies" name="allergies" value={formData.allergies} onChange={handleChange} placeholder="Séparer par des virgules" />
                  <FormInput label="Antécédents médicaux" name="antecedentsMedicaux" value={formData.antecedentsMedicaux} onChange={handleChange} />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                  <FormInput label="Antécédents chirurgicaux" name="antecedentsChirurgicaux" value={formData.antecedentsChirurgicaux} onChange={handleChange} />
                  <FormInput label="Traitement habituel" name="traitementHabituel" value={formData.traitementHabituel} onChange={handleChange} />
                </div>
              </div>

              {/* Socio-professionnel */}
              <div>
                <h5 className="text-lg font-semibold text-indigo-600 flex items-center gap-2 mb-4"><FaBriefcase /> Socio-professionnel</h5>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <FormInput label="Profession" name="profession" value={formData.profession} onChange={handleChange} />
                  <FormSelect label="Situation familiale" name="situationFamiliale" value={formData.situationFamiliale ?? ''} onChange={handleChange} options={situationOptions} />
                  <FormInput label="Mutuelle" name="mutuelle" value={formData.mutuelle} onChange={handleChange} />
                </div>
                <FormInput label="N° Mutuelle" name="numeroMutuelle" value={formData.numeroMutuelle} onChange={handleChange} className="mt-4" />
              </div>

              {/* Personne de contact */}
              <div>
                <h5 className="text-lg font-semibold text-indigo-600 flex items-center gap-2 mb-4"><FaUserMd /> Personne de contact</h5>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <FormInput label="Nom complet" name="personneContactNom" value={formData.personneContactNom} onChange={handleChange} />
                  <FormInput label="Lien" name="personneContactLien" value={formData.personneContactLien} onChange={handleChange} placeholder="Parent, conjoint, etc." />
                  <FormInput label="Téléphone" name="personneContactTelephone" value={formData.personneContactTelephone} onChange={handleChange} />
                </div>
              </div>

              {/* Consentement */}
              <div className="flex items-center">
                <input type="checkbox" id="consentement" name="consentement" checked={formData.consentement} onChange={handleChange} className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" />
                <label htmlFor="consentement" className="ml-2 text-sm text-gray-700">
                  J'autorise l&apos;établissement à utiliser mes données médicales pour les soins et la recherche.
                </label>
              </div>
            </div>
          </div>

          {/* Notes */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-sm overflow-hidden sticky top-6">
              <div className="bg-gradient-to-r from-indigo-50 to-purple-50 px-6 py-3 border-b">
                <h5 className="font-semibold text-gray-800 flex items-center gap-2"><FaFileAlt /> Informations complémentaires</h5>
              </div>
              <div className="p-6">
                <FormTextarea name="notes" value={formData.notes || ''} onChange={handleChange} rows={4} placeholder="Informations complémentaires..." />
                <div className="mt-4 p-3 bg-blue-50 rounded-md text-xs text-blue-700">Les champs marqués d&apos;une étoile (*) sont obligatoires.</div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-4 mt-8">
          <button type="button" onClick={() => router.push('/patients')} className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition">Annuler</button>
          <button type="submit" disabled={loading} className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition disabled:opacity-50 flex items-center gap-2">
            {loading ? <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div> En cours...</> : <><FaSave /> {isEditMode ? 'Mettre à jour' : 'Créer'}</>}
          </button>
        </div>
      </form>
    </div>
  );
};

export default PatientFormPage;