export type Role = "SUPER_ADMIN" | "ADMIN" | "TRESORIER" | "DIRECTEUR_PROJET" | "MEMBRE_TITULAIRE" | "MEMBRE_OBSERVATIF";
export type StatutPaiement = "EN_ATTENTE" | "VALIDE" | "REJETE";
export type StatutRapport = "SOUMIS" | "APPROUVE" | "REJETE";

export interface User {
  id: string;
  nom: string;
  prenom: string;
  email: string;
  role: Role;
  actif: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Cotisation {
  id: string;
  membreId: string;
  montant: number;
  preuvePaiement: string;
  statut: StatutPaiement;
  commentaire?: string;
  valideParId?: string;
  datePaiement: string;
  createdAt: string;
  membre?: User;
  validePar?: User;
}

export interface Projet {
  id: string;
  nom: string;
  description?: string;
  directeurId: string;
  dateDebut: string;
  dateFin?: string;
  createdAt: string;
  directeur?: User;
}

export interface Depense {
  id: string;
  montant: number;
  description: string;
  date: string;
  projetId?: string;
  justificatif?: string | null;
  creeParId: string;
  createdAt: string;
  creePar?: User;
  projet?: Projet;
}

export interface Recette {
  id: string;
  montant: number;
  description: string;
  source?: string;
  date: string;
  justificatif?: string | null;
  creeParId: string;
  createdAt: string;
  creePar?: User;
}

export interface RapportProjet {
  id: string;
  projetId: string;
  soumisParId: string;
  totalRevenus: number;
  totalDepenses: number;
  details: string;
  piecesJointes?: string;
  statut: StatutRapport;
  commentaire?: string;
  valideParId?: string;
  createdAt: string;
  projet?: Projet;
  soumisPar?: User;
  validePar?: User;
}

export interface DashboardStats {
  totalRecettes: number;
  totalDepenses: number;
  soldeNet: number;
  totalCotisations: number;
  cotisationsEnAttente: number;
  rapportsProjetsEnAttente: number;
}

export interface MonthlyData {
  label: string;
  recettes: number;
  depenses: number;
}
