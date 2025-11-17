
import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import Table from './components/Table';
import Dashboard from './components/Dashboard';
import Modal from './components/Modal';
import MapVisualization from './components/MapVisualization';
import { 
  MENU_ITEMS, 
  MOCK_CAMPAIGNS, 
  MOCK_PLACETTES_DATA, 
  MOCK_NOTATIONS_DATA, 
  MOCK_VEILLE_DATA,
  MOCK_TRAITEMENT_DATA,
  MOCK_USERS_DATA,
  MOCK_SYLVICULTURE_DATA
} from './constants';
import { MenuItem, Tab, ViewType, Role, FormField } from './types';
import { X, Layout, Bell, User, LogOut, ShieldCheck, Map as MapIcon, List } from 'lucide-react';

const App: React.FC = () => {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  
  // --- APP STATE MANAGEMENT ---
  const [campaigns, setCampaigns] = useState(MOCK_CAMPAIGNS);
  const [placettes, setPlacettes] = useState(MOCK_PLACETTES_DATA);
  const [notations, setNotations] = useState(MOCK_NOTATIONS_DATA);
  const [veilles, setVeilles] = useState(MOCK_VEILLE_DATA);
  const [traitements, setTraitements] = useState(MOCK_TRAITEMENT_DATA);
  const [sylviculture, setSylviculture] = useState(MOCK_SYLVICULTURE_DATA);
  const [users, setUsers] = useState(MOCK_USERS_DATA);

  // --- SESSION SIMULATION (ROLE SWITCHER) ---
  const [currentRole, setCurrentRole] = useState<Role>(Role.ADMIN);
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  
  const currentUser = {
    name: 'Amine Merroual',
    role: currentRole,
    department: 'AGENCE NATIONALE DES EAUX ET FORETS'
  };

  const [tabs, setTabs] = useState<Tab[]>([
    { id: 'dashboard', title: 'Réseau Systématique', viewType: ViewType.DASHBOARD }
  ]);
  const [activeTabId, setActiveTabId] = useState<string>('dashboard');

  // --- MODAL STATE ---
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null); 
  const [currentFormFields, setCurrentFormFields] = useState<FormField[]>([]);
  const [modalTitle, setModalTitle] = useState('');

  // --- NAVIGATION ---
  const handleNavigate = (item: MenuItem) => {
    const existingTab = tabs.find(t => t.id === item.id);
    if (existingTab) {
      setActiveTabId(existingTab.id);
      setViewMode('list'); // Reset to list view on nav
    } else {
      const newTab: Tab = {
        id: item.id,
        title: item.label,
        viewType: item.viewType || ViewType.TABLE
      };
      setTabs([...tabs, newTab]);
      setActiveTabId(newTab.id);
      setViewMode('list');
    }
  };

  const closeTab = (e: React.MouseEvent, tabId: string) => {
    e.stopPropagation();
    const newTabs = tabs.filter(t => t.id !== tabId);
    setTabs(newTabs);
    if (activeTabId === tabId && newTabs.length > 0) {
      setActiveTabId(newTabs[newTabs.length - 1].id);
    } else if (newTabs.length === 0) {
        setActiveTabId('');
    }
  };

  // --- CRUD ACTIONS ---
  const getActiveStateHelpers = () => {
    if (activeTabId.includes('campagne')) return { data: campaigns, setter: setCampaigns, type: 'campagne' };
    if (activeTabId.includes('placette')) return { data: placettes, setter: setPlacettes, type: 'placette' };
    if (activeTabId.includes('notation')) return { data: notations, setter: setNotations, type: 'notation' };
    if (activeTabId.includes('veille')) return { data: veilles, setter: setVeilles, type: 'veille' };
    if (activeTabId.includes('traitement')) return { data: traitements, setter: setTraitements, type: 'traitement' };
    if (activeTabId.includes('prog_coupes')) return { data: sylviculture, setter: setSylviculture, type: 'sylviculture' };
    if (activeTabId.includes('users')) return { data: users, setter: setUsers, type: 'user' };
    return null;
  };

  const handleAdd = () => {
    setEditingItem(null);
    setModalTitle(getModalTitle(activeTabId, false));
    setCurrentFormFields(getFormConfig(activeTabId));
    setIsModalOpen(true);
  };

  const handleEdit = (item: any) => {
    setEditingItem(item);
    setModalTitle(getModalTitle(activeTabId, true));
    setCurrentFormFields(getFormConfig(activeTabId));
    setIsModalOpen(true);
  };

  const handleDelete = (item: any) => {
    if (!window.confirm(`Êtes-vous sûr de vouloir supprimer cet élément ?`)) return;
    
    const helper = getActiveStateHelpers();
    if (helper) {
      helper.setter((prev: any[]) => prev.filter((i) => i.id !== item.id));
    }
  };

  const handleCloseCampaign = (item: any) => {
    if (!window.confirm(`Voulez-vous clôturer la campagne ${item.year} ?`)) return;
    setCampaigns(campaigns.map(c => c.id === item.id ? { ...c, status: 'Clôturé' } : c));
  };

  const handleFormSubmit = (formData: any) => {
    const helper = getActiveStateHelpers();
    if (!helper) return;

    if (editingItem) {
      // Update existing
      helper.setter((prev: any[]) => prev.map((i) => i.id === editingItem.id ? { ...formData, id: editingItem.id } : i));
    } else {
      // Create new
      const newId = Math.random().toString(36).substr(2, 9);
      helper.setter((prev: any[]) => [...prev, { ...formData, id: newId }]);
    }
    setIsModalOpen(false);
  };

  // --- FORM CONFIGURATIONS ---
  const getModalTitle = (tabId: string, isEdit: boolean) => {
    const prefix = isEdit ? 'Éditer' : 'Ajouter';
    if (tabId.includes('campagne')) return `${prefix} Campagne`;
    if (tabId.includes('placette')) return `${prefix} Placette`;
    if (tabId.includes('notation')) return `${prefix} Notation`;
    if (tabId.includes('veille')) return `${prefix} Fiche de Veille`;
    if (tabId.includes('traitement')) return `${prefix} Traitement`;
    if (tabId.includes('prog_coupes')) return `${prefix} Coupe`;
    if (tabId.includes('users')) return `${prefix} Utilisateur`;
    return `${prefix} Élément`;
  };

  const getFormConfig = (tabId: string): FormField[] => {
    if (tabId.includes('campagne')) {
      return [
        { key: 'year', label: 'Année', type: 'number', required: true },
        { key: 'startDate', label: 'Date de début', type: 'date', required: true },
        { key: 'endDate', label: 'Date de fin', type: 'date', required: true },
      ];
    }
    if (tabId.includes('placette')) {
      return [
        { key: 'num', label: 'N° Placette', type: 'text', required: true },
        { key: 'dreflcd', label: 'DREFLCD', type: 'select', options: ['RIF', 'MOYEN ATLAS', 'HAUT ATLAS', 'ORIENTAL', 'SUD-OUEST'], required: true },
        { key: 'dpeflcd', label: 'DPEFLCD', type: 'select', options: ['CHEFCHAOUEN', 'TETOUAN', 'IFRANE', 'AZILAL', 'MARRAKECH'], required: true },
        { key: 'secteur', label: 'Secteur', type: 'select', options: ['BAB TAZA', 'BENI HASSAN', 'AZROU', 'OURIKA'], required: true },
        { key: 'parcelle', label: 'Parcelle', type: 'text' },
        { key: 'foret', label: 'Nom de la forêt', type: 'text' },
        { key: 'canton', label: 'Canton', type: 'text' },
        { key: 'perimetre', label: 'Périmètre', type: 'text' },
        { key: 'commune', label: 'Commune', type: 'text' },
        { key: 'zone', label: 'Zone Lambert (I-IV)', type: 'select', options: ['1', '2', '3', '4'] },
        { key: 'x', label: 'Coord. X (Lambert)', type: 'number' },
        { key: 'y', label: 'Coord. Y (Lambert)', type: 'number' },
      ];
    }
    if (tabId.includes('notation')) {
      return [
        { key: 'placette', label: 'N° Placette', type: 'text', required: true },
        { key: 'code', label: 'Code x4km', type: 'text' },
        { key: 'annee', label: 'Année', type: 'number', required: true },
        { key: 'observateur', label: 'Observateur 1', type: 'select', options: ['HAMIDI', 'MERROUAL', 'FYAD', 'BENANI'], required: true },
        { key: 'observateur2', label: 'Observateur 2', type: 'select', options: ['HAMIDI', 'MERROUAL', 'FYAD', 'BENANI'] },
        { key: 'age', label: 'Age placette', type: 'select', options: ['Jeune', 'Adulte', 'Vieux'] },
        { key: 'date', label: 'Date visite', type: 'date', required: true },
        { key: 'statut', label: 'Statut', type: 'select', options: ['1', '2', '3'] },
        { key: 'observations', label: 'Observations', type: 'textarea' },
      ];
    }
    if (tabId.includes('veille')) {
        return [
            { key: 'annee', label: 'Année', type: 'number', required: true },
            { key: 'numero', label: 'Numéro', type: 'text', required: true },
            { key: 'date', label: 'Date Observation', type: 'date' },
            { key: 'commune', label: 'Commune', type: 'text' },
            { key: 'secteur', label: 'Secteur', type: 'text' },
            { key: 'foret', label: 'Forêt', type: 'text' },
            { key: 'parcelle', label: 'Parcelle', type: 'text' },
            { key: 'nature', label: 'Nature Attaque', type: 'text' },
            // Added Coords
            { key: 'zone', label: 'Zone Lambert (I-IV)', type: 'select', options: ['1', '2', '3', '4'] },
            { key: 'x', label: 'Coord. X (Lambert)', type: 'number' },
            { key: 'y', label: 'Coord. Y (Lambert)', type: 'number' },
        ];
    }
    if (tabId.includes('traitement')) {
      return [
        // Section 1: Identification
        { section: 'Identification', key: 'num', label: 'Numéro du traitement', type: 'text', required: true },
        { section: 'Identification', key: 'type_traitement', label: 'Type de traitement', type: 'select', options: ['Phyto-traitement', 'Sylvo-traitement'], required: true },
        { section: 'Identification', key: 'nature', label: 'Nature de l\'attaque', type: 'select', options: ['Processionnaire du Pin', 'Lymantria Dispar', 'Scolyte', 'Tordeuse', 'Autre'], required: true },
        { section: 'Identification', key: 'province', label: 'Province', type: 'select', options: ['KENITRA', 'IFRANE', 'CHEFCHAOUEN', 'AZILAL', 'KHENIFRA'] },
        { section: 'Identification', key: 'commune', label: 'Commune', type: 'select', options: ['SIDI TAIBI', 'AZROU', 'BAB TAZA', 'AGUELMOUS'] },
        { section: 'Identification', key: 'dpeflcd', label: 'DPEFLCD', type: 'select', options: ['KENITRA', 'IFRANE', 'CHEFCHAOUEN'] },
        { section: 'Identification', key: 'secteur', label: 'Secteur', type: 'select', options: ['Nord', 'Sud', 'Est', 'Ouest'] },
        { section: 'Identification', key: 'num_fiches', label: 'Numéros des fiches', type: 'text' },
        { section: 'Identification', key: 'superf_sig', label: 'Superficie signalée (ha)', type: 'number' },
        { section: 'Identification', key: 'essence', label: 'Essence', type: 'select', options: ['Pin maritime', 'Cèdre de l\'Atlas', 'Chêne liège', 'Chêne vert'] },
        
        // Added Coords to Section 1
        { section: 'Identification', key: 'zone', label: 'Zone Lambert (I-IV)', type: 'select', options: ['1', '2', '3', '4'] },
        { section: 'Identification', key: 'x', label: 'Coord. X (Lambert)', type: 'number' },
        { section: 'Identification', key: 'y', label: 'Coord. Y (Lambert)', type: 'number' },

        // Section 2: Confirmation
        { section: 'Confirmation', key: 'date_conf', label: 'Date de confirmation', type: 'date' },
        { section: 'Confirmation', key: 'superf_conf', label: 'Superficie confirmée (ha)', type: 'number' },

        // Section 3: Traitement
        { section: 'Traitement', key: 'date_trait', label: 'Date du traitement', type: 'date' },
        { section: 'Traitement', key: 'superf_traite', label: 'Superficie traitée (ha)', type: 'number' },
        { section: 'Traitement', key: 'produits', label: 'Produits utilisés', type: 'text' },

        // Section 4: Observation
        { section: 'Observation', key: 'observation', label: 'Observation', type: 'textarea' },
      ];
    }
    if (tabId.includes('prog_coupes')) {
      return [
        { section: 'Localisation', key: 'programId', label: 'ID Programme', type: 'text', required: true },
        { section: 'Localisation', key: 'foret', label: 'Forêt', type: 'text', required: true },
        { section: 'Localisation', key: 'canton', label: 'Canton', type: 'text' },
        { section: 'Localisation', key: 'parcelle', label: 'Parcelle', type: 'text', required: true },
        
        { section: 'Technique', key: 'typeCoupe', label: 'Type de Coupe', type: 'select', options: ['Coupe Rase', 'Eclaircie', 'Coupe Sanitaire', 'Coupe de Régénération'], required: true },
        { section: 'Technique', key: 'essence', label: 'Essence', type: 'select', options: ['Cèdre', 'Pin Maritime', 'Chêne Liège', 'Chêne Vert', 'Eucalyptus'], required: true },
        { section: 'Technique', key: 'volume', label: 'Volume Estimé (m3)', type: 'number' },
        { section: 'Technique', key: 'surface', label: 'Surface (ha)', type: 'number' },
        
        { section: 'Planification', key: 'status', label: 'État d\'avancement', type: 'select', options: ['Programmé', 'En cours', 'Réalisé', 'Annulé'], required: true },
        { section: 'Planification', key: 'dateProgrammation', label: 'Date Programmée', type: 'date', required: true },
        { section: 'Planification', key: 'dateExecution', label: 'Date Réalisation', type: 'date' },
        { section: 'Planification', key: 'adjudicataire', label: 'Adjudicataire', type: 'text' },
      ];
    }
    if (tabId.includes('users')) {
        return [
            { key: 'nom', label: 'Nom d\'utilisateur', type: 'text', required: true },
            { key: 'login', label: 'Login', type: 'text', required: true },
            { key: 'password', label: 'Mot de passe', type: 'text' },
            { key: 'dreflcd', label: 'DREFLCD', type: 'select', options: ['RABAT-SALE-KENITRA', 'FES-MEKNES', 'TANGER-TETOUAN', 'ORIENTAL'] },
            { key: 'email', label: 'eMail', type: 'text' },
            { key: 'tel', label: 'Téléphone', type: 'text' },
            { key: 'date_crea', label: 'Date de création', type: 'date' },
            { key: 'actif', label: 'Actif', type: 'select', options: ['Oui', 'Non'] },
            { key: 'role', label: 'Rôle', type: 'select', options: ['Administrateur', 'Validateur', 'Observateur'] },
        ];
    }
    return [{ key: 'name', label: 'Nom', type: 'text' }];
  };

  const renderContent = () => {
    const currentTab = tabs.find(t => t.id === activeTabId);
    if (!currentTab) return <div className="flex flex-col items-center justify-center h-full text-slate-400 font-medium gap-2"><Layout size={48} opacity={0.2} />Aucun onglet ouvert</div>;

    const tableProps = {
        onAdd: handleAdd,
        onEdit: handleEdit,
        onDelete: handleDelete,
        userRole: currentUser.role
    };

    const supportsMap = currentTab.id.includes('placette') || currentTab.id.includes('veille') || currentTab.id.includes('traitement');

    // MAP VIEW
    if (viewMode === 'map' && supportsMap) {
        if (currentTab.id.includes('placette')) return <MapVisualization data={placettes} type="placette" />;
        if (currentTab.id.includes('veille')) return <MapVisualization data={veilles} type="veille" />;
        if (currentTab.id.includes('traitement')) return <MapVisualization data={traitements} type="traitement" />;
    }

    // TABLE VIEW
    switch (currentTab.viewType) {
      case ViewType.DASHBOARD:
        return <Dashboard />;
      case ViewType.TABLE:
        if (currentTab.id.includes('campagne')) {
            return (
                <Table 
                    {...tableProps}
                    title="Gestion des Campagnes"
                    data={campaigns}
                    onCloseCampaign={handleCloseCampaign}
                    columns={[
                        { key: 'year', label: 'Année' },
                        { key: 'startDate', label: 'Date Début' },
                        { key: 'endDate', label: 'Date Fin' },
                        { 
                            key: 'status', 
                            label: 'Statut',
                            render: (val) => (
                                <span className={`px-3 py-1 rounded-full text-xs font-extrabold border uppercase tracking-wide ${
                                    val === 'Active' 
                                    ? 'bg-green-100 text-green-800 border-green-200' 
                                    : 'bg-slate-100 text-slate-600 border-slate-200'
                                }`}>
                                    {val}
                                </span>
                            )
                        }
                    ]}
                />
            )
        }
        if (currentTab.id.includes('placette')) {
            return (
                <Table 
                    {...tableProps}
                    title={`Gestion des Placettes`}
                    data={placettes}
                    columns={[
                        { key: 'num', label: 'N° Placette', render: (val) => <span className="font-bold text-slate-900">#{val}</span> },
                        { key: 'dreflcd', label: 'DREFLCD' },
                        { key: 'dpeflcd', label: 'DPEFLCD' },
                        { key: 'secteur', label: 'Secteur' },
                        { key: 'foret', label: 'Forêt' },
                        { key: 'canton', label: 'Canton' },
                        { key: 'parcelle', label: 'Parcelle', render: (val) => <span className="font-mono text-slate-700 bg-slate-100 px-1 rounded">{val}</span> },
                        { key: 'commune', label: 'Commune' },
                        { key: 'x', label: 'X (Lambert)', render: (val) => <span className="font-mono text-xs">{val}</span> },
                        { key: 'y', label: 'Y (Lambert)', render: (val) => <span className="font-mono text-xs">{val}</span> },
                    ]}
                />
            );
        }
        if (currentTab.id.includes('notation')) {
            return (
                <Table 
                    {...tableProps}
                    title="Suivi Sanitaire (Notations)"
                    data={notations}
                    columns={[
                        { key: 'placette', label: 'N° Placette', render: (val) => <span className="font-bold">#{val}</span> },
                        { key: 'code', label: 'Code' },
                        { key: 'annee', label: 'Année' },
                        { key: 'observateur', label: 'Observateur' },
                        { key: 'date', label: 'Date Visite' },
                        { key: 'statut', label: 'Statut' },
                        { key: 'defol', label: 'Défoliation', render: (val) => <span className={`${parseInt(val || 0) > 20 ? 'text-rose-600 font-bold' : 'text-slate-700'}`}>{val}</span> },
                        { key: 'mortalite', label: 'Mortalité' },
                        { key: 'ravageur', label: 'Ravageur', render: (val) => <span className="font-bold text-emerald-900">{val}</span> },
                    ]}
                />
            );
        }
        if (currentTab.id.includes('veille')) {
            return (
                <Table 
                    {...tableProps}
                    title="Fiches de Veille Sanitaire"
                    data={veilles}
                    columns={[
                        { key: 'annee', label: 'Année' },
                        { key: 'numero', label: 'Numéro', render: (val) => <span className="font-mono font-bold text-blue-700">{val}</span> },
                        { key: 'date', label: 'Date Obs.' },
                        { key: 'commune', label: 'Commune' },
                        { key: 'secteur', label: 'Secteur' },
                        { key: 'foret', label: 'Forêt' },
                        { key: 'parcelle', label: 'Parcelle' },
                        { key: 'nature', label: 'Nature Attaque', render: (val) => <span className="px-2 py-0.5 bg-amber-100 text-amber-800 rounded border border-amber-200 font-semibold text-xs">{val}</span> },
                        { key: 'zone', label: 'Zone', render: (val) => val ? <span className="font-mono bg-slate-100 px-1 rounded text-xs">Z{val}</span> : '-' },
                    ]}
                />
            );
        }
        if (currentTab.id.includes('traitement')) {
            return (
                <Table 
                    {...tableProps}
                    title="Traitements Phytosanitaires"
                    data={traitements}
                    columns={[
                        { key: 'num', label: 'N° Traitement' },
                        { key: 'type_traitement', label: 'Type', render: (val) => <span className="font-bold">{val}</span> },
                        { key: 'nature', label: 'Nature', render: (val) => <span className="text-rose-700">{val}</span> },
                        { key: 'province', label: 'Province' },
                        { key: 'commune', label: 'Commune' },
                        { key: 'superf_sig', label: 'Superf. Signalée' },
                        { key: 'superf_traite', label: 'Superf. Traitée' },
                        { key: 'essence', label: 'Essence' },
                    ]}
                />
            );
        }
        if (currentTab.id.includes('prog_coupes')) {
            return (
                <Table 
                    {...tableProps}
                    title="Programme des Coupes Sylvicoles"
                    data={sylviculture}
                    columns={[
                        { key: 'programId', label: 'ID Prog.', render: (val) => <span className="font-mono text-xs font-bold text-slate-600">{val}</span> },
                        { key: 'foret', label: 'Forêt' },
                        { key: 'parcelle', label: 'Parcelle', render: (val) => <span className="bg-slate-100 px-1.5 py-0.5 rounded text-xs font-mono font-bold">{val}</span> },
                        { key: 'typeCoupe', label: 'Type de Coupe' },
                        { key: 'essence', label: 'Essence' },
                        { key: 'volume', label: 'Volume (m3)', render: (val) => <span className="font-bold">{val}</span> },
                        { key: 'dateProgrammation', label: 'Date Prévue' },
                        { key: 'status', label: 'Statut', render: (val) => {
                            let color = 'bg-slate-100 text-slate-600 border-slate-200';
                            if (val === 'En cours') color = 'bg-amber-100 text-amber-700 border-amber-200';
                            if (val === 'Réalisé') color = 'bg-emerald-100 text-emerald-700 border-emerald-200';
                            if (val === 'Annulé') color = 'bg-rose-100 text-rose-700 border-rose-200';
                            return <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black border uppercase tracking-wide ${color}`}>{val}</span>
                        }},
                    ]}
                />
            );
        }
        if (currentTab.id.includes('users')) {
             return (
                <Table 
                    {...tableProps}
                    title="Gestion des Utilisateurs"
                    data={users}
                    columns={[
                        { key: 'login', label: 'Login', render: (val) => <span className="font-mono text-slate-600">{val}</span> },
                        { key: 'nom', label: 'Nom & Prénom', render: (val) => <div className="font-bold text-slate-900">{val}</div> },
                        { key: 'email', label: 'Email' },
                        { key: 'dreflcd', label: 'DREFLCD' },
                        { key: 'role', label: 'Rôle', render: (val) => <span className="bg-blue-50 text-blue-700 border border-blue-200 px-2 py-0.5 rounded text-xs uppercase font-bold">{val}</span> },
                        { key: 'date_crea', label: 'Créé le' },
                        { key: 'actif', label: 'Actif', render: (val) => val ? <span className="text-green-600 font-bold">Oui</span> : <span className="text-red-500">Non</span> },
                    ]}
                />
            );
        }
        return <div className="p-10 text-slate-500 font-medium">Module en construction...</div>;

      default:
        return <div className="p-10 text-slate-500 font-medium">Vue non supportée</div>;
    }
  };

  const showViewToggle = activeTabId.includes('placette') || activeTabId.includes('veille') || activeTabId.includes('traitement');

  return (
    <div className="flex h-screen overflow-hidden text-slate-900 font-sans bg-[#f0f4f8]">
      <Sidebar 
        items={MENU_ITEMS} 
        onNavigate={handleNavigate} 
        isCollapsed={isSidebarCollapsed}
        toggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
      />

      <div className="flex-1 flex flex-col min-w-0 relative z-0">
        <header className="flex-none px-8 pt-6 pb-0 flex flex-col gap-4 z-20 relative bg-[#f0f4f8]">
             <div className="flex items-center justify-between">
                <div className="flex flex-col">
                    <h1 className="text-2xl font-black text-slate-900 tracking-tight leading-none drop-shadow-sm">
                        <span className="text-emerald-700">ANEF</span> <span className="text-slate-400 font-light">2025</span>
                    </h1>
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-1.5 pl-0.5">AGENCE NATIONALE DES EAUX ET FORETS</span>
                </div>
                
                <div className="flex items-center gap-5">
                    {/* SIMULATION ROLE SWITCHER */}
                    <div className="flex items-center gap-2 px-3 py-1 bg-yellow-50 border border-yellow-200 rounded-lg mr-4">
                        <ShieldCheck size={16} className="text-yellow-600" />
                        <span className="text-xs font-bold text-yellow-700 uppercase">Mode :</span>
                        <select 
                            value={currentRole} 
                            onChange={(e) => setCurrentRole(e.target.value as Role)}
                            className="bg-transparent text-xs font-bold text-slate-800 outline-none cursor-pointer"
                        >
                            <option value={Role.ADMIN}>Administrateur</option>
                            <option value={Role.VALIDATOR}>Validateur</option>
                            <option value={Role.OBSERVER}>Observateur</option>
                        </select>
                    </div>

                    <div className="relative group cursor-pointer">
                        <div className="p-2.5 rounded-full bg-white/80 hover:bg-white transition-colors border border-slate-200 shadow-sm">
                            <Bell size={20} className="text-slate-600 group-hover:text-slate-800 transition-colors" />
                        </div>
                        <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-rose-500 rounded-full ring-2 ring-white animate-pulse"></span>
                    </div>
                    <div className="flex items-center gap-3 pl-4 border-l border-slate-300/40">
                        <div className="text-right hidden md:block">
                            <p className="text-sm font-bold text-slate-900">{currentUser.name}</p>
                            <p className="text-xs text-emerald-600 font-bold uppercase">{currentUser.role}</p>
                        </div>
                        <div className="h-10 w-10 bg-white rounded-full border-2 border-white shadow-md flex items-center justify-center overflow-hidden cursor-pointer transform hover:scale-105 transition-transform">
                            <User size={20} className="text-slate-600" />
                        </div>
                        <button className="p-2 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded-lg transition-colors" title="Déconnexion">
                           <LogOut size={18} />
                        </button>
                    </div>
                </div>
             </div>

             <div className="flex justify-between items-end">
                 <div className="flex gap-2 overflow-x-auto no-scrollbar px-1 items-end">
                    {tabs.map(tab => (
                        <div
                            key={tab.id}
                            onClick={() => {
                                setActiveTabId(tab.id);
                                setViewMode('list'); // Reset to list when changing tab
                            }}
                            className={`
                                group relative flex items-center gap-3 px-6 rounded-t-xl cursor-pointer transition-all duration-200 min-w-[160px] border-t border-x
                                ${activeTabId === tab.id 
                                    ? 'bg-white text-emerald-900 shadow-[0_-4px_12px_rgba(0,0,0,0.05)] z-10 border-white h-12 py-3' 
                                    : 'bg-slate-200/60 hover:bg-slate-200 text-slate-600 hover:text-slate-800 border-transparent h-11 py-2.5 mb-0 opacity-80 hover:opacity-100'
                                }
                            `}
                        >
                            <span className="text-sm font-bold truncate">{tab.title}</span>
                            <button 
                                onClick={(e) => closeTab(e, tab.id)}
                                className={`ml-auto p-1 rounded-full hover:bg-rose-100 hover:text-rose-600 transition-all ${activeTabId === tab.id ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}
                            >
                                <X size={14} strokeWidth={3} />
                            </button>
                            
                            {activeTabId === tab.id && (
                                <div className="absolute top-0 left-0 w-full h-0.5 bg-emerald-500 rounded-t-full"></div>
                            )}
                        </div>
                    ))}
                 </div>

                 {/* VIEW TOGGLE (List vs Map) */}
                 {showViewToggle && (
                     <div className="flex bg-white p-1 rounded-lg border border-slate-200 shadow-sm mb-1 z-20">
                         <button 
                            onClick={() => setViewMode('list')}
                            className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-bold transition-all ${viewMode === 'list' ? 'bg-slate-800 text-white shadow-md' : 'text-slate-600 hover:bg-slate-50'}`}
                         >
                             <List size={14} /> Liste
                         </button>
                         <button 
                            onClick={() => setViewMode('map')}
                            className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-bold transition-all ${viewMode === 'map' ? 'bg-emerald-600 text-white shadow-md' : 'text-slate-600 hover:bg-emerald-50 hover:text-emerald-700'}`}
                         >
                             <MapIcon size={14} /> Carte
                         </button>
                     </div>
                 )}
             </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6 md:p-8 relative scroll-smooth">
            {renderContent()}
        </main>
      </div>

      <Modal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleFormSubmit}
        title={modalTitle}
        fields={currentFormFields}
        initialData={editingItem}
      />
    </div>
  );
};

export default App;
