
import { ChannelType, Lead, LeadStatus, PipelineStage, FinancialConfig, IntegrationsConfig, KPI, Client } from '../types';

export const generateId = () => Math.random().toString(36).substr(2, 9);

export const INITIAL_FINANCIAL_CONFIG: FinancialConfig = {
  fixedCosts: [
    { id: '1', description: 'Aluguel do Escritório', value: 2500 },
    { id: '2', description: 'Assinatura CRM + Softwares', value: 800 },
    { id: '3', description: 'Internet e Energia', value: 400 },
    { id: '4', description: 'Pró-labore Sócios', value: 5000 },
  ],
  variableCosts: [
    { id: '1', description: 'Impostos (Simples Nacional)', value: 1200 },
    { id: '2', description: 'Comissão Vendedores (Outubro)', value: 2500 },
  ],
  adSpends: [
    { id: '1', platform: 'Facebook', value: 1500 },
    { id: '2', platform: 'Google', value: 1000 },
  ],
};

export const INITIAL_INTEGRATIONS_CONFIG: IntegrationsConfig = {
  webhookUrl: '',
};

export const MOCK_CLIENTS: Client[] = [
  {
    id: generateId(),
    companyName: 'Padaria Central Ltda',
    cnpj: '12.345.678/0001-90',
    ceoName: 'João da Silva',
    address: 'Av. Paulista, 1000 - SP',
    whatsapp: '11999998888',
    contractStartDate: '2023-01-15',
    contractValue: 1500,
    status: 'ACTIVE'
  },
  {
    id: generateId(),
    companyName: 'Clínica Sorriso Feliz',
    cnpj: '98.765.432/0001-10',
    ceoName: 'Dra. Maria Oliveira',
    address: 'Rua Augusta, 500 - SP',
    whatsapp: '11988887777',
    contractStartDate: '2023-06-20',
    contractValue: 2500,
    status: 'ACTIVE'
  }
];

export const MOCK_LEADS: Lead[] = [
  // --- PREVIOUS MONTH LEAD (For MoM Calculation) ---
  {
    id: generateId(),
    name: 'Cliente Antigo',
    company: 'Venda Setembro Ltda',
    channel: ChannelType.COLD_CALL,
    status: LeadStatus.QUALIFIED,
    pipelineStage: PipelineStage.CLOSED_WON,
    dealValue: 3000,
    createdAt: '2023-09-15T10:00:00Z', // Previous month relative to default view
    closedAt: '2023-09-20T10:00:00Z',
    whatsapp: '11999990000',
    email: 'setembro@venda.com',
    address: 'Rua Setembro, 99',
    coldCallProgress: { whatsapp1: true, email1: true, call1: true, whatsapp2: true, email2: true },
    notes: 'Cliente muito satisfeito com o atendimento inicial.'
  },

  // --- TRAFFIC LEADS ---
  {
    id: generateId(),
    name: 'Ana Silva',
    company: 'Boutique Flor',
    channel: ChannelType.TRAFFIC,
    status: LeadStatus.QUALIFIED,
    pipelineStage: PipelineStage.CLOSED_WON,
    dealValue: 1500,
    createdAt: '2023-10-01T10:00:00Z',
    closedAt: '2023-10-05T10:00:00Z',
    whatsapp: '11999991111',
    email: 'ana@flor.com',
    address: 'Shopping Plaza, Loja 42',
    trafficProgress: { whatsapp1: true, call1: true, whatsappReport: true },
    notes: 'Interessada em gestão de Instagram.'
  },
  {
    id: generateId(),
    name: 'Carlos Souza',
    company: 'Tech Soluções',
    channel: ChannelType.TRAFFIC,
    status: LeadStatus.QUALIFIED,
    pipelineStage: PipelineStage.MEETING_SCHEDULED,
    dealValue: 3000,
    createdAt: '2023-10-05T14:00:00Z',
    meetingDate: '2023-10-25T14:30:00', // Scheduled meeting
    whatsapp: '11988882222',
    email: 'carlos@tech.com',
    address: 'Av. Brigadeiro Faria Lima, 2000',
    trafficProgress: { whatsapp1: true, call1: true, whatsappReport: true },
    notes: 'Agendado reunião para apresentar proposta de Google Ads.'
  },
  {
    id: generateId(),
    name: 'Pedro Rocha',
    company: 'Padaria Central',
    channel: ChannelType.TRAFFIC,
    status: LeadStatus.IN_PROGRESS,
    dealValue: 0,
    createdAt: '2023-10-12T09:00:00Z',
    whatsapp: '11977773333',
    email: 'pedro@padaria.com',
    address: 'Rua do Pão, 123',
    trafficProgress: { whatsapp1: true, call1: false, whatsappReport: false }
  },

  // --- COLD CALL LEADS ---
  {
    id: generateId(),
    name: 'Marcos Vinicius',
    company: 'Advocacia MV',
    channel: ChannelType.COLD_CALL,
    status: LeadStatus.IN_PROGRESS,
    dealValue: 0,
    createdAt: '2023-10-02T11:00:00Z',
    coldCallProgress: { whatsapp1: true, email1: true, call1: true, whatsapp2: false, email2: false }
  },
  {
    id: generateId(),
    name: 'Julia Roberts',
    company: 'Clinica Estética',
    channel: ChannelType.COLD_CALL,
    status: LeadStatus.QUALIFIED,
    pipelineStage: PipelineStage.PROPOSAL_SENT,
    dealValue: 4500,
    createdAt: '2023-10-08T16:00:00Z',
    meetingDate: '2023-10-10T10:00:00', // Past meeting
    coldCallProgress: { whatsapp1: true, email1: true, call1: true, whatsapp2: true, email2: true },
    notes: 'Secretária pediu para enviar proposta por email.'
  },

  // --- DOOR TO DOOR LEADS ---
  {
    id: generateId(),
    name: 'Roberto Justos',
    company: 'Restaurante Sabor',
    channel: ChannelType.DOOR_TO_DOOR,
    status: LeadStatus.IN_PROGRESS,
    dealValue: 0,
    createdAt: '2023-10-10T10:30:00Z',
    address: 'Rua da Gastronomia, 55',
    doorProgress: { visitDone: true }
  },
  {
    id: generateId(),
    name: 'Fernanda Lima',
    company: 'PetShop Amigo',
    channel: ChannelType.DOOR_TO_DOOR,
    status: LeadStatus.QUALIFIED,
    pipelineStage: PipelineStage.CLOSED_WON,
    dealValue: 2000,
    createdAt: '2023-10-01T09:00:00Z',
    closedAt: '2023-10-02T15:00:00Z',
    doorProgress: { visitDone: true },
    notes: 'Dona muito simpática, fechou pacote básico.'
  },
];

export const calculateKPIs = (leads: Lead[], financials: FinancialConfig): KPI => {
  const closedLeads = leads.filter(l => l.pipelineStage === PipelineStage.CLOSED_WON);
  const grossRevenue = closedLeads.reduce((acc, curr) => acc + curr.dealValue, 0);
  
  // Summing up expenses from arrays
  const totalFixedCosts = financials.fixedCosts.reduce((acc, item) => acc + item.value, 0);
  const totalVariableCosts = financials.variableCosts.reduce((acc, item) => acc + item.value, 0);
  const totalAdSpend = financials.adSpends.reduce((acc, item) => acc + item.value, 0);

  const totalCosts = totalFixedCosts + totalAdSpend + totalVariableCosts;
  const netProfit = grossRevenue - totalCosts;

  const trafficLeads = leads.filter(l => l.channel === ChannelType.TRAFFIC);
  const trafficSales = trafficLeads.filter(l => l.pipelineStage === PipelineStage.CLOSED_WON).length;
  
  // CAC (Blended) -> Total Ad Spend / Traffic Customers (since ads drive traffic)
  const cacMedia = trafficSales > 0 ? totalAdSpend / trafficSales : 0;

  const meetings = leads.filter(l => l.status === LeadStatus.QUALIFIED || l.pipelineStage).length;
  
  // Mock LTV (Assuming average retention of 6 months for closed deals)
  const ticket = closedLeads.length > 0 ? grossRevenue / closedLeads.length : 0;
  const ltv = ticket * 6; 

  const roi = totalCosts > 0 ? ((grossRevenue - totalCosts) / totalCosts) * 100 : 0;

  const monthlyRevenue = grossRevenue;
  const annualRevenue = grossRevenue * 12;
  const totalExpenses = totalCosts;
  const grossProfit = grossRevenue - totalAdSpend - totalVariableCosts;
  const churnRate = 4.2; // Mock churn rate
  const averageTicket = ticket;

  return {
    revenue: grossRevenue,
    netProfit,
    cac: cacMedia,
    ltv,
    roi,
    leadsTotal: leads.length,
    meetingsTotal: meetings,
    salesTotal: closedLeads.length,
    totalFixedCosts,
    totalVariableCosts,
    totalAdSpend,
    monthlyRevenue,
    annualRevenue,
    totalExpenses,
    grossProfit,
    churnRate,
    averageTicket
  };
};
