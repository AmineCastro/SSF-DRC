
export enum ViewType {
  TABLE = 'TABLE',
  FORM = 'FORM',
  DASHBOARD = 'DASHBOARD',
  MAP = 'MAP'
}

export enum Role {
  ADMIN = 'Administrateur',
  OBSERVER = 'Observateur',
  VALIDATOR = 'Validateur'
}

export interface MenuItem {
  id: string;
  label: string;
  icon?: string;
  children?: MenuItem[];
  viewType?: ViewType;
}

export interface Tab {
  id: string;
  title: string;
  viewType: ViewType;
  data?: any; 
}

export interface FormField {
  key: string;
  label: string;
  type: 'text' | 'date' | 'select' | 'number' | 'textarea'; // Added textarea
  options?: string[]; // For select inputs
  required?: boolean;
  section?: string; // Added for grouping fields
}

// Data Interfaces
export interface Campaign {
  id: string;
  year: number;
  startDate: string;
  endDate: string;
  status: 'Active' | 'Clôturé' | 'Planifié';
}

export interface Plot {
  id: string;
  num: string; // Changed from placette to match Mock Data keys
  dreflcd: string;
  dpeflcd: string;
  secteur: string;
  foret: string;
  observateur?: string; // Made optional
  date?: string; // Made optional
  status?: number | string; // Flexible
  health?: 'Good' | 'Moderate' | 'Critical';
  parcelle?: string;
  canton?: string;
  perimetre?: string;
  commune?: string;
  x?: string;
  y?: string;
  zone?: string;
  [key: string]: any; // Allow dynamic access
}

export interface Sylviculture {
  id: string;
  programId: string;
  foret: string;
  canton: string;
  parcelle: string;
  typeCoupe: string;
  essence: string;
  volume: number; // m3
  surface: number; // ha
  dateProgrammation: string;
  dateExecution?: string;
  status: 'Programmé' | 'En cours' | 'Réalisé' | 'Annulé';
  adjudicataire?: string;
}

export interface StatData {
  name: string;
  value1: number;
  value2: number;
  value3?: number;
}
