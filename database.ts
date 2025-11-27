
import { 
  collection, 
  doc, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  onSnapshot, 
  query, 
  orderBy 
} from 'firebase/firestore';
import { db } from './firebaseConfig';
import { Lead, Client, FinancialConfig, IntegrationsConfig } from '../types';

// --- COLEÇÕES ---
const LEADS_COL = 'leads';
const CLIENTS_COL = 'clients';
const SETTINGS_COL = 'settings';

// --- LEADS ---

export const subscribeToLeads = (callback: (leads: Lead[]) => void) => {
  const q = query(collection(db, LEADS_COL), orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snapshot) => {
    const leads = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Lead));
    callback(leads);
  });
};

export const addLeadToDB = async (lead: Lead) => {
  await setDoc(doc(db, LEADS_COL, lead.id), lead);
};

export const updateLeadInDB = async (lead: Lead) => {
  await updateDoc(doc(db, LEADS_COL, lead.id), { ...lead });
};

// --- CLIENTS ---

export const subscribeToClients = (callback: (clients: Client[]) => void) => {
  const q = query(collection(db, CLIENTS_COL));
  return onSnapshot(q, (snapshot) => {
    const clients = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Client));
    callback(clients);
  });
};

export const addClientToDB = async (client: Client) => {
  await setDoc(doc(db, CLIENTS_COL, client.id), client);
};

export const updateClientInDB = async (client: Client) => {
  await updateDoc(doc(db, CLIENTS_COL, client.id), { ...client });
};

// --- SETTINGS (Financials & Integrations) ---

export const subscribeToFinancials = (callback: (config: FinancialConfig | null) => void) => {
  return onSnapshot(doc(db, SETTINGS_COL, 'financials'), (doc) => {
    if (doc.exists()) {
      callback(doc.data() as FinancialConfig);
    } else {
      callback(null);
    }
  });
};

export const saveFinancialsToDB = async (config: FinancialConfig) => {
  await setDoc(doc(db, SETTINGS_COL, 'financials'), config);
};

export const subscribeToIntegrations = (callback: (config: IntegrationsConfig | null) => void) => {
  return onSnapshot(doc(db, SETTINGS_COL, 'integrations'), (doc) => {
    if (doc.exists()) {
      callback(doc.data() as IntegrationsConfig);
    } else {
      callback(null);
    }
  });
};

export const saveIntegrationsToDB = async (config: IntegrationsConfig) => {
  await setDoc(doc(db, SETTINGS_COL, 'integrations'), config);
};
