export enum TypePrescription {
  Medicament = 'Médicament',
  Examen = 'Examen',
  Soin = 'Soin',
  Reeducation = 'Rééducation',
  Regime = 'Régime'
}

export enum StatutPrescription {
  Active = 'Active',
  Terminee = 'Terminée',
  Annulee = 'Annulée',
  EnAttente = 'En attente'
}

export interface Prescription {
  idPrescription: number;
  numeroPrescription: string;
  idConsultation: number | null;
  idHospitalisation: number | null;
  idMedecin: number;
  medecinNom: string;
  medecinPrenom: string;
  idPatient: number;
  patientNom: string;
  patientPrenom: string;
  datePrescription: string;
  typePrescription: TypePrescription;
  description: string;
  instructions: string | null;
  urgente: boolean;
  dateDebut: string | null;
  dateFin: string | null;
  statut: StatutPrescription;
  dateAnnulation: string | null;
  motifAnnulation: string | null;
  notesComplementaires: string | null;
}

export interface PrescriptionMedicament {
  idPrescriptionMed: number;
  idMedicament: number;
  medicamentNom: string | null;
  posologie: string;
  dureeTraitement: string | null;
  quantitePrescrite: number;
  quantiteDelivree: number | null;
  instructions: string | null;
  renouvelable: boolean;
  nombreRenouvellements: number | null;
  dateDebut: string | null;
  dateFin: string | null;
}

export type PrescriptionCreate = Omit<Prescription,
  'idPrescription' | 'medecinNom' | 'medecinPrenom' | 'patientNom' | 'patientPrenom' | 'dateAnnulation'
>;