
import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import ChannelManager from './components/ChannelManager';
import Pipeline from './components/Pipeline';
import KanbanBoard from './components/KanbanBoard';
import Settings from './components/Settings';
import Integrations from './components/Integrations';
import ActiveClients from './components/ActiveClients';
import CalendarView from './components/CalendarView';
import Login from './components/Login';
import { Lead, FinancialConfig, IntegrationsConfig, Client, LeadStatus, PipelineStage, ChannelType } from './types';
import { MOCK_LEADS, INITIAL_FINANCIAL_CONFIG, INITIAL_INTEGRATIONS_CONFIG, MOCK_CLIENTS, generateId } from './services/mockData';
import { Menu, DollarSign, Moon, Sun, Loader2 } from 'lucide-react';

// FIREBASE SERVICES
import { auth } from './services/firebaseConfig';
import { onAuthStateChanged, User } from 'firebase/auth';
import { 
  subscribeToLeads, 
  addLeadToDB, 
  updateLeadInDB, 
  subscribeToClients, 
  addClientToDB, 
  updateClientInDB,
  subscribeToFinancials,
  saveFinancialsToDB,
  subscribeToIntegrations,
  saveIntegrationsToDB
} from './services/database';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  
  const [currentView, setCurrentView] = useState('dashboard');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const savedMode = localStorage.getItem('apro_dark_mode');
    return savedMode === 'true';
  });

  // --- APPLICATION STATE (Synced with Firebase) ---
  const [leads, setLeads] = useState<Lead[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [financials, setFinancials] = useState<FinancialConfig>(INITIAL_FINANCIAL_CONFIG);
  const [integrations, setIntegrations] = useState<IntegrationsConfig>(INITIAL_INTEGRATIONS_CONFIG);

  // --- AUTH & SUBSCRIPTIONS EFFECT ---
  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
    });
    return () => unsubscribeAuth();
  }, []);

  // Subscribe to Data ONLY when user is logged in
  useEffect(() => {
    if (!user) return;

    // 1. Leads Listener
    const unsubLeads = subscribeToLeads((data) => setLeads(data));
    
    // 2. Clients Listener
    const unsubClients = subscribeToClients((data) => setClients(data));

    // 3. Settings Listener
    const unsubFin = subscribeToFinancials((data) => {
      if (data) setFinancials(data);
    });
    const unsubInt = subscribeToIntegrations((data) => {
      if (data) setIntegrations(data);
    });

    return () => {
      unsubLeads();
      unsubClients();
      unsubFin();
      unsubInt();
    };
  }, [user]);

  // Dark Mode Effect
  useEffect(() => {
    if (isDarkMode) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
    localStorage.setItem('apro_dark_mode', isDarkMode.toString());
  }, [isDarkMode]);

  // --- DB WRAPPERS ---

  const handleAddLead = (newLead: Lead) => {
      addLeadToDB(newLead);
  };

  const handleUpdateLead = (updatedLead: Lead) => {
      updateLeadInDB(updatedLead);
  };

  const handleAddClient = (newClient: Client) => {
    addClientToDB(newClient);

    // Create Shadow Lead for Revenue
    const shadowLead: Lead = {
        id: generateId(),
        name: newClient.ceoName,
        company: newClient.companyName,
        channel: ChannelType.TRAFFIC,
        status: LeadStatus.QUALIFIED,
        pipelineStage: PipelineStage.CLOSED_WON,
        dealValue: newClient.contractValue,
        createdAt: new Date().toISOString(),
        closedAt: new Date().toISOString(),
        whatsapp: newClient.whatsapp,
        address: newClient.address,
        notes: 'Cliente cadastrado manualmente via Clientes Ativos.',
        trafficProgress: { whatsapp1: true, call1: true, whatsappReport: true }
    };
    addLeadToDB(shadowLead);
  };

  const handleUpdateClient = (updatedClient: Client) => {
    updateClientInDB(updatedClient);
  };

  const handleConvertLeadToClient = (clientData: Omit<Client, 'id' | 'status'>, lead: Lead) => {
      const newClient: Client = {
          id: generateId(),
          ...clientData,
          status: 'ACTIVE'
      };
      addClientToDB(newClient);

      const updatedLead: Lead = {
          ...lead,
          status: LeadStatus.QUALIFIED,
          pipelineStage: PipelineStage.CLOSED_WON,
          dealValue: clientData.contractValue,
          closedAt: new Date().toISOString()
      };
      updateLeadInDB(updatedLead);
      alert("Sucesso! Contrato fechado e salvo na nuvem.");
  };

  const handleFinancialUpdate = (config: FinancialConfig) => {
    saveFinancialsToDB(config);
    // Optimistic update for UI responsiveness
    setFinancials(config);
  };

  const handleIntegrationsUpdate = (config: IntegrationsConfig) => {
    saveIntegrationsToDB(config);
    setIntegrations(config);
  };

  const toggleDarkMode = () => setIsDarkMode(!isDarkMode);

  // --- RENDERING ---

  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
           <Loader2 className="animate-spin text-blue-600" size={48} />
           <p className="text-slate-500 font-medium">Carregando AgênciaPRO...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Login onLogin={() => {}} />;
  }

  const renderView = () => {
    switch (currentView) {
      case 'dashboard':
        return <Dashboard leads={leads} financials={financials} clients={clients} />;
      case 'channels':
        return (
          <ChannelManager 
            leads={leads} 
            updateLead={handleUpdateLead} 
            addLead={handleAddLead} 
            convertLeadToClient={handleConvertLeadToClient}
          />
        );
      case 'pipeline':
        return (
          <Pipeline 
            leads={leads} 
            updateLead={handleUpdateLead} 
            webhookUrl={integrations.webhookUrl} 
            clients={clients} 
          />
        );
      case 'kanban':
        return (
          <KanbanBoard 
            leads={leads} 
            updateLead={handleUpdateLead} 
            webhookUrl={integrations.webhookUrl}
          />
        );
      case 'calendar':
        return <CalendarView leads={leads} />;
      case 'active-clients':
        return <ActiveClients clients={clients} addClient={handleAddClient} updateClient={handleUpdateClient} />;
      case 'integrations':
        return <Integrations integrations={integrations} setIntegrations={handleIntegrationsUpdate} />;
      case 'settings':
        return <Settings financials={financials} setFinancials={handleFinancialUpdate} />;
      default:
        return <Dashboard leads={leads} financials={financials} clients={clients} />;
    }
  };

  return (
    <div className={`flex flex-col md:flex-row min-h-screen font-sans text-slate-900 dark:text-slate-100 bg-slate-50 dark:bg-slate-900 overflow-hidden transition-colors duration-300`}>
      
      {/* Mobile Header */}
      <div className="md:hidden bg-slate-900 text-white p-4 flex items-center justify-start gap-4 shadow-md z-20 sticky top-0">
        <button onClick={() => setIsMobileMenuOpen(true)} className="p-2 text-slate-300 hover:text-white -ml-2">
          <Menu size={24} />
        </button>
        <div className="flex items-center gap-2">
           <div className="bg-blue-600 p-1.5 rounded-lg">
             <DollarSign size={20} className="text-white" />
           </div>
           <span className="text-lg font-bold tracking-tight">AgênciaPRO</span>
        </div>
      </div>

      <Sidebar 
        currentView={currentView} 
        setCurrentView={(view) => { setCurrentView(view); setIsMobileMenuOpen(false); }}
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
      />
      
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-30 md:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        ></div>
      )}
      
      <main className="flex-1 overflow-x-hidden overflow-y-auto bg-slate-50 dark:bg-slate-900 h-[calc(100vh-64px)] md:h-screen relative transition-colors duration-300">
        <button 
            onClick={toggleDarkMode}
            className="fixed top-4 right-4 z-50 p-2.5 rounded-full bg-white dark:bg-slate-800 text-slate-600 dark:text-yellow-400 shadow-lg border border-slate-200 dark:border-slate-700 hover:scale-110 transition-transform"
            title={isDarkMode ? "Modo Claro" : "Modo Escuro"}
        >
            {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
        </button>

        {renderView()}
      </main>
    </div>
  );
};

export default App;
