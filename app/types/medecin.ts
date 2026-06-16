// types/medecin.ts

import { Specialite } from "./specialite";

export interface Medecin {
  idMedecin: number;
  matricule: string;
  nom: string;
  prenom: string;
  dateNaissance?: string | null;
  lieuNaissance?: string | null;
  genre: 'M' | 'F';   // ← chaîne
  telephone?: string | null;
  email?: string | null;
  adresse?: string | null;
  idSpecialite?: number | null;
  nomSpecialite?: string;
  qualification?: string | null;
  diplome?: string | null;
  numeroOrdre?: string | null;
  dateEmbauche?: string | null;
  salaire?: number | null;
  disponibilite: 'Disponible' | 'EnConge' | 'Absent' | 'EnFormation'; // ← chaîne
  photo?: string | null;
  notes?: string | null;
  dateCreation: string;
  specialite?: Specialite | null;
}

export interface MedecinCreate {
  matricule: string;
  nom: string;
  prenom: string;
  dateNaissance?: string | null;
  lieuNaissance?: string | null;
  genre: 'M' | 'F';
  telephone?: string | null;
  email?: string | null;
  adresse?: string | null;
  idSpecialite?: number | null;
  qualification?: string | null;
  diplome?: string | null;
  numeroOrdre?: string | null;
  dateEmbauche?: string | null;
  salaire?: number | null;
  disponibilite: 'Disponible' | 'EnConge' | 'Absent' | 'EnFormation';
  photo?: string | null;
  notes?: string | null;
}