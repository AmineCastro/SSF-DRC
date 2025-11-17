
import { MenuItem, ViewType, Campaign, Plot, StatData, Sylviculture } from './types';
import { LayoutGrid, Grid2X2, Activity, FilePieChart, Settings, Users, Bug, Sprout, ClipboardList, ShieldAlert, Map, Axe } from 'lucide-react';

export const APP_TITLE = "AGENCE NATIONALE DES EAUX ET FORETS";
export const APP_SUBTITLE = "Centre National de Gestion des Risques Climatiques Forestiers";

export const MENU_ITEMS: MenuItem[] = [
  {
    id: 'net8x8',
    label: 'Réseau 8x8',
    icon: 'Grid',
    children: [
      { id: 'campagne8x8', label: 'Campagne', viewType: ViewType.TABLE },
      { id: 'placette8x8', label: 'Fiches Placettes', viewType: ViewType.TABLE },
      { id: 'notation8x8', label: 'Fiches Notation', viewType: ViewType.TABLE },
    ]
  },
  {
    id: 'net4x4',
    label: 'Réseau 4x4',
    icon: 'Grid2X2',
    children: [
      { id: 'campagne4x4', label: 'Campagne', viewType: ViewType.TABLE },
      { id: 'placette4x4', label: 'Fiches Placettes', viewType: ViewType.TABLE },
      { id: 'notation4x4', label: 'Fiches Notation', viewType: ViewType.TABLE },
    ]
  },
  {
    id: 'veille',
    label: 'Veille Sanitaire',
    icon: 'Activity',
    children: [
      { id: 'veille_cours', label: 'Veille (En cours)', viewType: ViewType.TABLE },
      { id: 'veille_valider', label: 'Veille (A valider)', viewType: ViewType.TABLE },
      { id: 'traitement', label: 'Traitements', viewType: ViewType.TABLE },
      { id: 'especes', label: 'Espèces de quarantaine', viewType: ViewType.TABLE },
    ]
  },
  {
    id: 'sylviculture',
    label: 'Sylviculture',
    icon: 'Axe',
    children: [
      { id: 'prog_coupes', label: 'Programme de Coupes', viewType: ViewType.TABLE },
    ]
  },
  {
    id: 'rapports',
    label: 'Rapports & Stats',
    icon: 'FileText',
    children: [
      { id: 'rap_sys', label: 'Réseau Systématique', viewType: ViewType.DASHBOARD },
      { id: 'rap_veille', label: 'Réseau de Veille', viewType: ViewType.DASHBOARD },
    ]
  },
  {
    id: 'gestion',
    label: 'Gestion',
    icon: 'Settings',
    children: [
      { id: 'users', label: 'Utilisateurs', viewType: ViewType.TABLE },
      { id: 'params', label: 'Paramètres', viewType: ViewType.FORM },
    ]
  }
];

// --- DATASETS REALISTES ET COMPLETS ---

export const MOCK_CAMPAIGNS: Campaign[] = [
  { id: '1', year: 2025, startDate: '01/01/2025', endDate: '31/12/2025', status: 'Active' },
  { id: '2', year: 2024, startDate: '01/01/2024', endDate: '31/12/2024', status: 'Clôturé' },
];

// Attributs: N° Placette, DREFLCD, DPEFLCD, Secteur, Parcelle, Forêt, Canton, Périmètre, Commune, X, Y, Zone
// UPDATED: Coordonnées réelles (Lat, Lng) pour affichage sur carte Google/Leaflet
export const MOCK_PLACETTES_DATA = [
  { id: 'P1', num: '888', dreflcd: 'RIF', dpeflcd: 'CHEFCHAOUEN', secteur: 'BAB TAZA', parcelle: '12-A', foret: 'TALASSEMTANE', canton: 'Bouhachem', perimetre: 'P-12', commune: 'Bab Taza', lat: 35.065, lng: -5.205, x: '450230', y: '510200', zone: '1', status: 1 },
  { id: 'P2', num: '889', dreflcd: 'RIF', dpeflcd: 'TETOUAN', secteur: 'BENI HASSAN', parcelle: '04-B', foret: 'BOJIBAR', canton: 'Ouad Lau', perimetre: 'P-08', commune: 'Tetouan', lat: 35.570, lng: -5.365, x: '452100', y: '512400', zone: '1', status: 2 },
  { id: 'P3', num: '902', dreflcd: 'MOYEN ATLAS', dpeflcd: 'IFRANE', secteur: 'AZROU', parcelle: '22-C', foret: 'CEDRAIE', canton: 'Michlifen', perimetre: 'P-45', commune: 'Azrou', lat: 33.425, lng: -5.195, x: '520100', y: '320150', zone: '2', status: 3 },
  { id: 'P4', num: '905', dreflcd: 'HAUT ATLAS', dpeflcd: 'MARRAKECH', secteur: 'OURIKA', parcelle: '10-A', foret: 'TOUBKAL', canton: 'Asni', perimetre: 'P-30', commune: 'Asni', lat: 31.250, lng: -7.930, x: '410200', y: '201200', zone: '2', status: 1 },
  { id: 'P5', num: '910', dreflcd: 'ORIENTAL', dpeflcd: 'BERKANE', secteur: 'TAFOGHALT', parcelle: '05-B', foret: 'BENI SNASSEN', canton: 'Zegzel', perimetre: 'P-02', commune: 'Berkane', lat: 34.850, lng: -2.400, x: '650300', y: '410500', zone: '1', status: 1 },
  { id: 'P6', num: '915', dreflcd: 'RIF', dpeflcd: 'TANGER', secteur: 'CAP SPARTEL', parcelle: '01-A', foret: 'PERDICARIS', canton: 'Rmilat', perimetre: 'P-01', commune: 'Tanger', lat: 35.790, lng: -5.920, x: '380000', y: '550000', zone: '1', status: 1 },
  { id: 'P7', num: '920', dreflcd: 'MOYEN ATLAS', dpeflcd: 'KHENIFRA', secteur: 'AGUELMOUS', parcelle: '15-D', foret: 'AJDIR', canton: 'Ajdir', perimetre: 'P-20', commune: 'Khenifra', lat: 33.030, lng: -5.600, x: '420000', y: '260000', zone: '2', status: 2 },
  { id: 'P8', num: '930', dreflcd: 'SUD-OUEST', dpeflcd: 'AGADIR', secteur: 'IMOUZZER', parcelle: '08-C', foret: 'ARGANERAIE', canton: 'Ida Outanane', perimetre: 'P-50', commune: 'Agadir', lat: 30.600, lng: -9.500, x: '150000', y: '80000', zone: '4', status: 1 },
];

// Attributs: Placette, Code, Année, Observateur, Date, Statut, Ravageur...
export const MOCK_NOTATIONS_DATA = [
  { id: 'N1', placette: '888', code: '9002', annee: '2025', observateur: 'HAMIDI', date: '09/07/2025', statut: '2', defol: '15%', mortalite: 'Néant', ravageur: 'Lymantria Dispar' },
  { id: 'N2', placette: '889', code: '9005', annee: '2025', observateur: 'MERROUAL', date: '08/07/2025', statut: '2', defol: '0%', mortalite: 'Néant', ravageur: 'Aucun' },
  { id: 'N3', placette: '902', code: '9120', annee: '2025', observateur: 'FYAD', date: '12/07/2025', statut: '1', defol: '45%', mortalite: 'Branches', ravageur: 'Processionnaire' },
];

// Attributs: Année, Numéro, Date, Commune, Secteur, Forêt, Parcelle, Nature attaque
// UPDATED: Coordonnées réelles
export const MOCK_VEILLE_DATA = [
  { id: 'V1', annee: '2025', numero: 'VS-001', date: '10/07/2025', commune: 'Tadla-Azilal', secteur: 'Ait Mhamed', foret: 'Tamga', parcelle: 'P12', nature: 'Dépérissement', lat: 31.850, lng: -6.350, x: '450000', y: '250000', zone: '2' },
  { id: 'V2', annee: '2025', numero: 'VS-002', date: '11/07/2025', commune: 'Rabat-Sale', secteur: 'Maamora', foret: 'Maamora', parcelle: 'A-203', nature: 'Scolyte', lat: 34.080, lng: -6.650, x: '365000', y: '380000', zone: '1' },
  { id: 'V3', annee: '2025', numero: 'VS-003', date: '12/07/2025', commune: 'Chefchaouen', secteur: 'Bab Berred', foret: 'Talassemtane', parcelle: 'B-10', nature: 'Processionnaire', lat: 35.020, lng: -5.050, x: '460000', y: '500000', zone: '1' },
  { id: 'V4', annee: '2025', numero: 'VS-004', date: '15/07/2025', commune: 'Ifrane', secteur: 'Dayet Aoua', foret: 'Cèdre', parcelle: 'C-15', nature: 'Tordeuse', lat: 33.650, lng: -5.050, x: '510000', y: '290000', zone: '2' },
];

// Attributs: Numéro, Nature attaque, Province, Commune, Superficie, Essence
// UPDATED: Coordonnées réelles
export const MOCK_TRAITEMENT_DATA = [
  { id: 'T1', num: 'TR-25-01', type_traitement: 'Phyto-traitement', nature: 'Processionnaire du Pin', province: 'KENITRA', commune: 'SIDI TAIBI', secteur: 'Nord', superf_sig: '50 ha', superf_traite: '50 ha', essence: 'Pin maritime', lat: 34.220, lng: -6.580, x: '360000', y: '385000', zone: '1' },
  { id: 'T2', num: 'TR-25-02', type_traitement: 'Sylvo-traitement', nature: 'Lymantria Dispar', province: 'IFRANE', commune: 'AZROU', secteur: 'Sud', superf_sig: '120 ha', superf_traite: '100 ha', essence: 'Cèdre de l\'Atlas', lat: 33.400, lng: -5.250, x: '505000', y: '285000', zone: '2' },
];

export const MOCK_SYLVICULTURE_DATA: Sylviculture[] = [
  { id: 'S1', programId: 'PC-2025-01', foret: 'MAAMORA', canton: 'A', parcelle: 'III-2', typeCoupe: 'Eclaircie', essence: 'Chêne Liège', volume: 450, surface: 15, dateProgrammation: '2025-02-15', status: 'En cours', adjudicataire: 'BOIS DU NORD SARL' },
  { id: 'S2', programId: 'PC-2025-02', foret: 'CEDRE', canton: 'Moudmane', parcelle: 'C-12', typeCoupe: 'Coupe Sanitaire', essence: 'Cèdre', volume: 120, surface: 5, dateProgrammation: '2025-03-01', status: 'Programmé' },
  { id: 'S3', programId: 'PC-2024-15', foret: 'BOJIBAR', canton: 'Sud', parcelle: 'P-05', typeCoupe: 'Coupe Rase', essence: 'Pin Maritime', volume: 800, surface: 25, dateProgrammation: '2024-11-10', dateExecution: '2024-12-20', status: 'Réalisé', adjudicataire: 'FOREST EXPLOIT' },
];

// Attributs: Nom, Login, DREFLCD, Email, Tel, Date création, Actif
export const MOCK_USERS_DATA = [
  { id: 'U1', nom: 'MERROUAL Amine', login: 'admin', dreflcd: 'RABAT-SALE-KENITRA', email: 'admin@eauxforets.gov.ma', tel: '0661000000', date_crea: '01/01/2023', actif: true, role: 'Administrateur' },
  { id: 'U2', nom: 'HAMIDI Karim', login: 'khamidi', dreflcd: 'FES-MEKNES', email: 'k.hamidi@eauxforets.gov.ma', tel: '0661111111', date_crea: '15/03/2024', actif: true, role: 'Observateur' },
  { id: 'U3', nom: 'FYAD Sara', login: 'sfyad', dreflcd: 'TANGER-TETOUAN-AL HOCEIMA', email: 's.fyad@eauxforets.gov.ma', tel: '0661222222', date_crea: '20/05/2024', actif: true, role: 'Validateur' },
];

export const MOCK_STATS_REGION: StatData[] = [
  { name: 'Rabat-Salé', value1: 40, value2: 24 },
  { name: 'Nord-Est', value1: 30, value2: 13 },
  { name: 'Haut-Atlas', value1: 20, value2: 58 },
  { name: 'Centre', value1: 27, value2: 39 },
  { name: 'Oriental', value1: 18, value2: 48 },
  { name: 'Rif', value1: 23, value2: 38 },
  { name: 'Sud-Ouest', value1: 34, value2: 43 },
];
