
export enum ChannelType {
  TRAFFIC = 'TRAFFIC', // Inbound/Ads
  COLD_CALL = 'COLD_CALL', // Outbound
  DOOR_TO_DOOR = 'DOOR_TO_DOOR', // Field Sales
}

export enum LeadStatus {
  NEW = 'NEW',
  IN_PROGRESS = 'IN_PROGRESS',
  QUALIFIED = 'QUALIFIED', // Ready for pipeline
  LOST = 'LOST',
}

export enum PipelineStage {
  MEETING_SCHEDULED = 'MEETING_SCHEDULED',
  PROPOSAL_SENT = 'PROPOSAL_SENT',
  CLOSED_WON = 'CLOSED_WON',
}

// Specific tracking for Cold Call Cadence - Reduced to 5 Steps
export interface ColdCallProgress {
  whatsapp1: boolean;
  email1: boolean;
  call1: boolean;
  whatsapp2: boolean;
  email2: boolean;
}

// Specific tracking for Paid Traffic - Updated to 3 Steps Order
export interface TrafficProgress {
  whatsapp1: boolean;      // 1. Msg Whats
  call1: boolean;          // 2. Ligação
  whatsappReport: boolean; // 3. Relatório
}

// Specific tracking for Door to Door
export interface DoorProgress {
  visitDone: boolean; // "Visita Realizada"
}

export interface Lead {
  id: string;
  name: string;
  company: string;
  channel: ChannelType;
  status: LeadStatus;
  pipelineStage?: PipelineStage; // Only exists if status === QUALIFIED
  dealValue: number;
  createdAt: string; // ISO Date
  closedAt?: string; // ISO Date - Date of sale closing
  meetingDate?: string; // ISO Date - Scheduled meeting
  
  // Contact info (Added recently)
  whatsapp?: string;
  email?: string;
  address?: string; // New field

  // Polymorphic progress based on channel
  coldCallProgress?: ColdCallProgress;
  trafficProgress?: TrafficProgress;
  doorProgress?: DoorProgress;

  // Notes / Observations
  notes?: string;
}

// --- Active Client Types ---

export type ClientStatus = 'ACTIVE' | 'CHURNED' | 'COMPLETED';
export type EndReason = 'TIME' | 'RESCISSION';

export interface Client {
  id: string;
  companyName: string;
  cnpj: string;
  ceoName: string;
  address: string;
  whatsapp: string;
  contractStartDate: string; // ISO Date "YYYY-MM-DD"
  contractValue: number;
  status: ClientStatus;
  endReason?: EndReason;
  endDate?: string; // ISO Date - When the contract ended
}

// --- Financial Types Refactored ---

export interface CostItem {
  id: string;
  description: string;
  value: number;
}

export interface AdSpendItem {
  id: string;
  platform: 'Facebook' | 'Google' | 'TikTok' | 'Youtube' | 'LinkedIn' | 'Outro';
  value: number;
}

export interface FinancialConfig {
  fixedCosts: CostItem[];     // List of fixed expenses with description
  variableCosts: CostItem[];  // List of variable expenses with description (Replacing percentage)
  adSpends: AdSpendItem[];    // List of ad investments by channel
}

export interface IntegrationsConfig {
  webhookUrl: string; // Integration URL for n8n/Make
}

export interface KPI {
  revenue: number;
  netProfit: number;
  cac: number;
  ltv: number;
  roi: number;
  leadsTotal: number;
  meetingsTotal: number;
  salesTotal: number;
  totalFixedCosts: number;
  totalVariableCosts: number;
  totalAdSpend: number;
  monthlyRevenue: number;
  annualRevenue: number;
  totalExpenses: number;
  grossProfit: number;
  churnRate: number;
  averageTicket: number;
}
