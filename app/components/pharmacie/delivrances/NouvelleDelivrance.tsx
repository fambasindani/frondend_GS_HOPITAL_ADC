'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import { FaSave, FaArrowLeft, FaPlus, FaTrash, FaPrint } from 'react-icons/fa';
import { delivranceService } from '@/app/services/delivranceService';
import { PatientSearchSelect } from '@/app/components/common/PatientSearchSelect';
import { MedecinSearchSelect } from '@/app/components/common/MedecinSearchSelect';
import { MedicamentSearchSelect } from '@/app/components/common/MedicamentSearchSelect';
import { LotSearchSelect } from '@/app/components/common/LotSearchSelect';
import { PrescriptionSearchSelect } from '@/app/components/common/PrescriptionSearchSelect';
import OrdonnanceModal from '../../prescriptions/OrdonnanceModal'; // à créer ou importer

type MotifDelivrance = 'SUR_ORDONNANCE' | 'URGENCE' | 'GRATUITE';

interface DetailDelivrance {
    idMedicament: number;
    idLot: number;
    quantiteDelivree: number;
    prixUnitaire: number;
    priseEnChargeMutuelle: number;
}

const NouvelleDelivrance = () => {
    const router = useRouter();
    const [form, setForm] = useState({
        numeroOrdonnance: '',
        idPatient: 0,
        idMedecinPrescripteur: null as number | null,
        idPrescriptionMed: null as number | null,
        motifDelivrance: 'SUR_ORDONNANCE' as MotifDelivrance,
        observations: '',
        signatureElectronique: false,
        details: [] as DetailDelivrance[],
    });

    const [currentDetail, setCurrentDetail] = useState<DetailDelivrance>({
        idMedicament: 0,
        idLot: 0,
        quantiteDelivree: 1,
        prixUnitaire: 0,
        priseEnChargeMutuelle: 0,
    });

    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState<{ [key: string]: string }>({});
    const [patientError, setPatientError] = useState('');
    const [selectedPrescription, setSelectedPrescription] = useState<{ id: number; numero: string } | null>(null);
    const [showOrdonnanceModal, setShowOrdonnanceModal] = useState(false);

    const handlePatientChange = (id: number | null) => {
        setForm(prev => ({ ...prev, idPatient: id || 0 }));
        if (id) setPatientError('');
    };

    const handleMedecinChange = (id: number | null) => {
        setForm(prev => ({ ...prev, idMedecinPrescripteur: id }));
    };

    const handlePrescriptionChange = (id: number | null, numeroPrescription?: string) => {
        setForm(prev => ({ ...prev, idPrescriptionMed: id }));
        if (id && numeroPrescription) {
            setSelectedPrescription({ id, numero: numeroPrescription });
        } else {
            setSelectedPrescription(null);
        }
    };

    const handlePrintOrdonnance = () => {
        if (selectedPrescription?.id) {
            setShowOrdonnanceModal(true);
        }
    };

    const handleMotifChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setForm(prev => ({ ...prev, motifDelivrance: e.target.value as MotifDelivrance }));
    };

    const handleMedicamentSelect = (id: number, nom: string) => {
        setCurrentDetail(prev => ({ ...prev, idMedicament: id, idLot: 0 }));
        if (errors.medicament) setErrors(prev => ({ ...prev, medicament: '' }));
    };

    const handleLotSelect = (lotId: number | null, numeroLot?: string, medicamentNom?: string, prixVenteUnitaire?: number) => {
        if (lotId) {
            setCurrentDetail(prev => ({
                ...prev,
                idLot: lotId,
                prixUnitaire: prixVenteUnitaire || 0,
            }));
            if (errors.lot) setErrors(prev => ({ ...prev, lot: '' }));
        } else {
            setCurrentDetail(prev => ({ ...prev, idLot: 0, prixUnitaire: 0 }));
        }
    };

    const handleQuantityChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = parseInt(e.target.value) || 0;
        setCurrentDetail(prev => ({ ...prev, quantiteDelivree: value > 0 ? value : 1 }));
        if (errors.quantite) setErrors(prev => ({ ...prev, quantite: '' }));
    };

    const handlePriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setCurrentDetail(prev => ({ ...prev, prixUnitaire: parseFloat(e.target.value) || 0 }));
        if (errors.prix) setErrors(prev => ({ ...prev, prix: '' }));
    };

    const handleMutuelleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setCurrentDetail(prev => ({ ...prev, priseEnChargeMutuelle: parseFloat(e.target.value) || 0 }));
    };

    const addDetail = () => {
        const newErrors: { [key: string]: string } = {};
        if (!currentDetail.idMedicament || currentDetail.idMedicament <= 0) newErrors.medicament = 'Sélectionnez un médicament';
        if (!currentDetail.idLot || currentDetail.idLot <= 0) newErrors.lot = 'Sélectionnez un lot';
        if (currentDetail.quantiteDelivree <= 0) newErrors.quantite = 'Quantité > 0';
        if (currentDetail.prixUnitaire <= 0) newErrors.prix = 'Prix unitaire > 0';
        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            toast.error('Veuillez corriger les erreurs');
            return;
        }
        setErrors({});
        setForm(prev => ({
            ...prev,
            details: [...prev.details, { ...currentDetail }],
        }));
        setCurrentDetail({
            idMedicament: 0,
            idLot: 0,
            quantiteDelivree: 1,
            prixUnitaire: 0,
            priseEnChargeMutuelle: 0,
        });
    };

    const removeDetail = (idx: number) => {
        setForm(prev => ({ ...prev, details: prev.details.filter((_, i) => i !== idx) }));
    };

    const validateForm = (): boolean => {
        let isValid = true;
        if (!form.idPatient) {
            setPatientError('Veuillez sélectionner un patient');
            isValid = false;
        } else {
            setPatientError('');
        }
        if (form.details.length === 0) {
            toast.error('Ajoutez au moins un médicament délivré');
            isValid = false;
        }
        return isValid;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validateForm()) return;
        setLoading(true);
        try {
            const payload = {
                ...form,
                idPrescriptionMed: null, // toujours null, on ignore la sélection
            };
            await delivranceService.create(payload);
            toast.success('Délivrance enregistrée');
            router.push('/pharmacie/delivrances');
        } catch (err: any) {
            toast.error(err.response?.data?.message || err.message || 'Erreur');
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
                    <h1 className="text-2xl font-bold">Nouvelle délivrance</h1>
                </div>

                <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow p-6 space-y-6">
                    {/* Patient, Médecin, Prescription */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <PatientSearchSelect
                            value={form.idPatient}
                            onChange={handlePatientChange}
                            required
                            label="Patient"
                            error={patientError}
                        />
                        <MedecinSearchSelect
                            value={form.idMedecinPrescripteur}
                            onChange={handleMedecinChange}
                            label="Médecin prescripteur"
                        />
                        <div>
                            <PrescriptionSearchSelect
                                value={form.idPrescriptionMed}
                                onChange={handlePrescriptionChange}
                                label="Ordonnance associée"
                                placeholder="Sélectionner une ordonnance (facultatif)"
                                patientId={form.idPatient || undefined}
                            />
                            {selectedPrescription && (
                                <div className="mt-2 flex justify-end">
                                    <button
                                        type="button"
                                        onClick={handlePrintOrdonnance}
                                        className="text-sm bg-green-100 text-green-700 px-3 py-1 rounded-md flex items-center gap-1 hover:bg-green-200 transition"
                                    >
                                        <FaPrint size={14} /> Imprimer l'ordonnance
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* N° ordonnance (manuel) et Motif */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Numéro d'ordonnance (manuel)
                            </label>
                            <input
                                type="text"
                                value={form.numeroOrdonnance}
                                onChange={e => setForm(prev => ({ ...prev, numeroOrdonnance: e.target.value }))}
                                className="w-full border border-gray-300 rounded-md p-2"
                                placeholder="Facultatif"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Motif de délivrance <span className="text-red-500">*</span>
                            </label>
                            <select
                                value={form.motifDelivrance}
                                onChange={handleMotifChange}
                                className="w-full border border-gray-300 rounded-md p-2"
                            >
                                <option value="SUR_ORDONNANCE">Sur ordonnance</option>
                                <option value="URGENCE">Urgence</option>
                                <option value="GRATUITE">Gratuite</option>
                            </select>
                        </div>
                    </div>

                    {/* Observations */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Observations</label>
                        <textarea rows={2} value={form.observations} onChange={e => setForm(prev => ({ ...prev, observations: e.target.value }))} className="w-full border rounded-md p-2" />
                    </div>

                    {/* Signature électronique */}
                    <div className="flex items-center">
                        <input type="checkbox" id="signature" checked={form.signatureElectronique} onChange={e => setForm(prev => ({ ...prev, signatureElectronique: e.target.checked }))} className="h-4 w-4 rounded border-gray-300 text-indigo-600" />
                        <label htmlFor="signature" className="ml-2 text-sm text-gray-700">Signature électronique</label>
                    </div>

                    {/* Section Médicaments délivrés */}
                    <div className="border-t border-gray-200 pt-4">
                        <h3 className="text-lg font-semibold mb-3">Médicaments délivrés</h3>
                        <div className="bg-gray-50 p-4 rounded-lg space-y-3">
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-7 gap-3 items-end">
                                <div className="col-span-2">
                                    <MedicamentSearchSelect
                                        value={currentDetail.idMedicament || null}
                                        onChange={handleMedicamentSelect}
                                        placeholder="Sélectionner un médicament"
                                        label="Médicament"
                                        error={errors.medicament}
                                        required
                                    />
                                </div>
                                <div className="col-span-2">
                                    <LotSearchSelect
                                        value={currentDetail.idLot || null}
                                        onChange={handleLotSelect}
                                        medicamentId={currentDetail.idMedicament || undefined}
                                        label="Lot"
                                        placeholder="Sélectionner un lot"
                                        error={errors.lot}
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs text-gray-500">
                                        Quantité <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="number"
                                        placeholder="Qté"
                                        value={currentDetail.quantiteDelivree}
                                        onChange={handleQuantityChange}
                                        className={`w-full border rounded-md p-2 ${errors.quantite ? 'border-red-500' : ''}`}
                                    />
                                    {errors.quantite && <p className="mt-1 text-xs text-red-600">{errors.quantite}</p>}
                                </div>
                                <div>
                                    <label className="block text-xs text-gray-500">
                                        Prix unitaire <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="number"
                                        step="0.001"
                                        placeholder="Prix unit."
                                        value={currentDetail.prixUnitaire}
                                        onChange={handlePriceChange}
                                        disabled
                                        className={`w-full border rounded-md p-2 bg-gray-100 ${errors.prix ? 'border-red-500' : ''}`}
                                    />
                                    {errors.prix && <p className="mt-1 text-xs text-red-600">{errors.prix}</p>}
                                </div>
                                <div>
                                    <label className="block text-xs text-gray-500">Mutuelle</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        placeholder="Mutuelle"
                                        value={currentDetail.priseEnChargeMutuelle}
                                        onChange={handleMutuelleChange}
                                        className="w-full border rounded-md p-2"
                                    />
                                </div>
                                <div>
                                    <button
                                        type="button"
                                        onClick={addDetail}
                                        className="bg-indigo-600 text-white px-3 py-2 rounded-md flex items-center justify-center gap-1 w-full h-10"
                                    >
                                        <FaPlus size={12} /> Ajouter
                                    </button>
                                </div>
                            </div>
                        </div>

                        {form.details.length === 0 && (
                            <p className="text-sm text-red-600 mt-2">Au moins un médicament est requis</p>
                        )}

                        {form.details.length > 0 && (
                            <div className="mt-4 overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200 text-sm">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-4 py-2 text-left">Médicament ID</th>
                                            <th className="px-4 py-2 text-left">Lot ID</th>
                                            <th className="px-4 py-2 text-left">Qté</th>
                                            <th className="px-4 py-2 text-left">Prix unit.</th>
                                            <th className="px-4 py-2 text-left">Mutuelle</th>
                                            <th className="px-4 py-2 text-left">Montant</th>
                                            <th className="px-4 py-2 text-center">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y">
                                        {form.details.map((det, idx) => {
                                            const montant = det.quantiteDelivree * det.prixUnitaire;
                                            return (
                                                <tr key={idx}>
                                                    <td className="px-4 py-2">{det.idMedicament}</td>
                                                    <td className="px-4 py-2">{det.idLot}</td>
                                                    <td className="px-4 py-2">{det.quantiteDelivree}</td>
                                                    <td className="px-4 py-2">{det.prixUnitaire.toFixed(2)}</td>
                                                    <td className="px-4 py-2">{det.priseEnChargeMutuelle.toFixed(2)}</td>
                                                    <td className="px-4 py-2">{montant.toFixed(2)}</td>
                                                    <td className="px-4 py-2 text-center">
                                                        <button type="button" onClick={() => removeDetail(idx)} className="text-red-500 hover:text-red-700"><FaTrash /></button>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>

                    {/* Boutons */}
                    <div className="flex justify-end gap-4 pt-4">
                        <button type="button" onClick={() => router.back()} className="border border-gray-300 px-6 py-2 rounded-lg text-gray-700 hover:bg-gray-50">
                            Annuler
                        </button>
                        <button type="submit" disabled={loading} className="bg-indigo-600 text-white px-6 py-2 rounded-lg flex items-center gap-2 hover:bg-indigo-500 disabled:opacity-50">
                            <FaSave /> {loading ? 'Enregistrement...' : 'Enregistrer'}
                        </button>
                    </div>
                </form>
            </div>

            {showOrdonnanceModal && (
                <OrdonnanceModal
                    isOpen={showOrdonnanceModal}
                    prescriptionId={selectedPrescription?.id ?? null}
                    onClose={() => setShowOrdonnanceModal(false)}
                />
            )}
        </div>
    );
};

export default NouvelleDelivrance;