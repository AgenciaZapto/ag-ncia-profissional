
import React, { useState, useMemo } from 'react';
import { Lead, PipelineStage, LeadStatus, ChannelType, Client } from '../types';
import { DollarSign, Calendar, CheckCircle, ExternalLink, Link as LinkIcon, Filter, Users, Phone, MapPin, TrendingUp, TrendingDown, Briefcase, Target, Ban, Send } from 'lucide-react';

interface PipelineProps {
  leads: Lead[];
  updateLead: (lead: Lead) => void;
  webhookUrl?: string;
  clients: Client[];
}

const Pipeline: React.FC<PipelineProps> = ({ leads, updateLead, webhookUrl, clients }) => {
  const [showWebhookToast, setShowWebhookToast] = useState(false);
  const [webhookStatus, setWebhookStatus] = useState<'success' | 'error' | 'sending'>('success');

  // --- DATE FILTER STATE ---
  const [startDate, setStartDate] = useState('2023-01-01');
  const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);

  // --- FILTER LOGIC ---
  const filteredLeadsByDate = useMemo(() => {
    return leads.filter(lead => {
        const leadDate = lead.createdAt.split('T')[0];
        return leadDate >= startDate && leadDate <= endDate;
    });
  }, [leads, startDate, endDate]);

  // --- MRR CALCULATION (Total from Active Clients) ---
  const totalMRR = useMemo(() => {
    return clients
      .filter(c => c.status === 'ACTIVE')
      .reduce((acc, curr) => acc + curr.contractValue, 0);
  }, [clients]);

  // --- CHURN CALCULATION (Lost Revenue from Clients) ---
  const churnRevenue = useMemo(() => {
    return clients
      .filter(c => {
        if (c.status === 'ACTIVE' || !c.endDate) return false;
        const end = c.endDate.split('T')[0];
        return end >= startDate && end <= endDate;
      })
      .reduce((acc, c) => acc + c.contractValue, 0);
  }, [clients, startDate, endDate]);

  // --- METRICS CALCULATIONS ---
  const metrics = useMemo(() => {
      // Channel counts
      const traffic = filteredLeadsByDate.filter(l => l.channel === ChannelType.TRAFFIC).length;
      const coldCall = filteredLeadsByDate.filter(l => l.channel === ChannelType.COLD_CALL).length;
      const door = filteredLeadsByDate.filter(l => l.channel === ChannelType.DOOR_TO_DOOR).length;
      
      const totalProspects = traffic + coldCall + door;
      const lost = filteredLeadsByDate.filter(l => l.status === LeadStatus.LOST).length;

      // Funnel Stages
      const meetings = filteredLeadsByDate.filter(l => l.pipelineStage === PipelineStage.MEETING_SCHEDULED).length;
      const proposals = filteredLeadsByDate.filter(l => l.pipelineStage === PipelineStage.PROPOSAL_SENT).length;
      const deals = filteredLeadsByDate.filter(l => l.pipelineStage === PipelineStage.CLOSED_WON).length;

      // Revenue
      const closedLeads = filteredLeadsByDate.filter(l => l.pipelineStage === PipelineStage.CLOSED_WON);
      const closedRevenue = closedLeads.reduce((sum, l) => sum + (l.dealValue || 0), 0);

      const revenueTraffic = closedLeads.filter(l => l.channel === ChannelType.TRAFFIC).reduce((sum, l) => sum + (l.dealValue || 0), 0);
      const revenueColdCall = closedLeads.filter(l => l.channel === ChannelType.COLD_CALL).reduce((sum, l) => sum + (l.dealValue || 0), 0);
      const revenueDoor = closedLeads.filter(l => l.channel === ChannelType.DOOR_TO_DOOR).reduce((sum, l) => sum + (l.dealValue || 0), 0);

      return { 
          traffic, coldCall, door, totalProspects, lost, 
          meetings, proposals, deals,
          closedRevenue, revenueTraffic, revenueColdCall, revenueDoor
      };
  }, [filteredLeadsByDate]);

  return (
    <div className="p-4 md:p-6 h-full flex flex-col relative animate-fade-in">
        {showWebhookToast && (
            <div className={`absolute top-6 right-6 px-4 py-3 rounded-lg shadow-lg flex items-center gap-3 z-50 animate-fade-in text-white ${
                webhookStatus === 'success' ? 'bg-green-600' : webhookStatus === 'error' ? 'bg-red-500' : 'bg-blue-500'
            }`}>
                {webhookStatus === 'success' && <CheckCircle size={20} />}
                {webhookStatus === 'error' && <LinkIcon size={20} />}
                {webhookStatus === 'sending' && <LinkIcon size={20} className="animate-pulse" />}
                <div>
                    <p className="font-bold text-sm">Venda Realizada!</p>
                    <p className="text-xs opacity-90">{webhookStatus === 'success' ? 'Dados enviados via Webhook.' : webhookStatus === 'error' ? 'Falha ao enviar Webhook.' : 'Enviando dados...'}</p>
                </div>
            </div>
        )}

      <header className="mb-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 mb-6">
            <div>
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Setor Estratégico</h1>
                <p className="text-slate-500 dark:text-slate-400 text-sm">Análise de Performance e Métricas de Conversão</p>
                <div className="bg-white dark:bg-slate-800 p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col md:flex-row items-center gap-2 w-fit mt-4">
                    <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 px-2">
                        <Calendar size={16} />
                        <span className="text-xs font-bold uppercase">Período</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="text-xs border border-slate-300 dark:border-slate-600 rounded px-2 py-1 outline-none focus:border-blue-500 text-slate-700 dark:text-slate-300 dark:bg-slate-900" />
                        <span className="text-slate-400">-</span>
                        <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="text-xs border border-slate-300 dark:border-slate-600 rounded px-2 py-1 outline-none focus:border-blue-500 text-slate-700 dark:text-slate-300 dark:bg-slate-900" />
                    </div>
                </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 items-stretch">
                {/* NEW CONTRACTS (GREEN) */}
                <div className="bg-emerald-600 text-white p-4 rounded-xl shadow-lg border border-emerald-500 min-w-[220px] animate-scale-up flex flex-col justify-between">
                    <div>
                        <div className="flex justify-between items-start mb-1">
                            <p className="text-xs font-bold text-emerald-100 uppercase tracking-wider">Novos Contratos</p>
                            <TrendingUp size={18} className="text-emerald-200" />
                        </div>
                        <p className="text-2xl font-bold mb-3">{metrics.closedRevenue.toLocaleString('pt-BR', {style: 'currency', currency: 'BRL'})}</p>
                    </div>
                    <div className="space-y-1 pt-3 border-t border-emerald-500/50">
                        <div className="flex justify-between text-[10px] text-emerald-100"><span>Tráfego Pago</span><span className="font-bold">{metrics.revenueTraffic.toLocaleString('pt-BR', {style: 'currency', currency: 'BRL'})}</span></div>
                        <div className="flex justify-between text-[10px] text-emerald-100"><span>Cold Call</span><span className="font-bold">{metrics.revenueColdCall.toLocaleString('pt-BR', {style: 'currency', currency: 'BRL'})}</span></div>
                        <div className="flex justify-between text-[10px] text-emerald-100"><span>Porta a Porta</span><span className="font-bold">{metrics.revenueDoor.toLocaleString('pt-BR', {style: 'currency', currency: 'BRL'})}</span></div>
                    </div>
                </div>

                {/* MRR TOTAL (BLUE) */}
                <div className="bg-blue-600 text-white p-4 rounded-xl shadow-lg border border-blue-500 min-w-[180px] animate-scale-up flex flex-col justify-between">
                     <div className="flex justify-between items-start mb-1">
                        <p className="text-xs font-bold text-blue-100 uppercase tracking-wider">MRR Total</p>
                        <Briefcase size={18} className="text-blue-200" />
                    </div>
                    <p className="text-2xl font-bold">{totalMRR.toLocaleString('pt-BR', {style: 'currency', currency: 'BRL'})}</p>
                    <p className="text-[10px] text-blue-200 mt-1">Receita Recorrente Mensal</p>
                </div>

                {/* CHURN (RED) */}
                 <div className="bg-white dark:bg-slate-800 text-slate-800 dark:text-white p-4 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 min-w-[180px] animate-scale-up relative overflow-hidden group flex flex-col justify-start">
                    <div className="absolute top-0 right-0 w-1 h-full bg-red-500"></div>
                    <div className="flex justify-between items-start mb-1">
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Receita Perdida</p>
                        <TrendingDown size={18} className="text-red-500" />
                    </div>
                    <p className="text-2xl font-bold text-red-600">{churnRevenue.toLocaleString('pt-BR', {style: 'currency', currency: 'BRL'})}</p>
                    <p className="text-[10px] text-slate-400 mt-1">Clientes cancelados no período</p>
                </div>
            </div>
        </div>

        {/* METRICS DASHBOARD - Reorganized from Channel Manager */}
        <div className="flex flex-col gap-3 mb-6">
            
            {/* ROW 1: INPUTS (2 ITEMS) - Total & Lost */}
            <div className="flex md:grid md:grid-cols-2 gap-3 overflow-x-auto pb-2 md:pb-0">
                {/* 1. Total */}
                <div className="bg-white dark:bg-slate-800 p-3 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col justify-between min-w-[140px]">
                    <p className="text-[10px] font-bold text-slate-400 uppercase">Total Prospectado</p>
                    <div className="flex justify-between items-end">
                        <p className="text-xl font-bold text-slate-800 dark:text-white">{metrics.totalProspects}</p>
                        <Target size={16} className="text-slate-400 mb-1" />
                    </div>
                </div>

                {/* 2. Lost */}
                <div className="bg-white dark:bg-slate-800 p-3 rounded-xl border border-red-100 dark:border-red-900/50 shadow-sm flex flex-col justify-between min-w-[140px]">
                    <p className="text-[10px] font-bold text-red-400 uppercase">Leads Perdidos</p>
                    <div className="flex justify-between items-end">
                        <p className="text-xl font-bold text-slate-800 dark:text-white">{metrics.lost}</p>
                        <Ban size={16} className="text-red-400 mb-1" />
                    </div>
                </div>
            </div>

            {/* ROW 2: FUNNEL RESULTS (3 ITEMS) - Meetings, Proposals, Deals */}
            <div className="flex md:grid md:grid-cols-3 gap-3 overflow-x-auto pb-2 md:pb-0">
                {/* 1. Meetings */}
                <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-xl border border-blue-200 dark:border-blue-800 shadow-sm flex flex-col justify-between min-w-[140px]">
                    <p className="text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase">Reuniões Agendadas</p>
                    <div className="flex justify-between items-end">
                        <p className="text-xl font-bold text-blue-900 dark:text-blue-100">{metrics.meetings}</p>
                        <Calendar size={16} className="text-blue-400 mb-1" />
                    </div>
                </div>

                {/* 2. Proposals */}
                <div className="bg-purple-50 dark:bg-purple-900/20 p-3 rounded-xl border border-purple-200 dark:border-purple-800 shadow-sm flex flex-col justify-between min-w-[140px]">
                    <p className="text-[10px] font-bold text-purple-600 dark:text-purple-400 uppercase">Propostas Enviadas</p>
                    <div className="flex justify-between items-end">
                        <p className="text-xl font-bold text-purple-900 dark:text-purple-100">{metrics.proposals}</p>
                        <Send size={16} className="text-purple-400 mb-1" />
                    </div>
                </div>

                {/* 3. Deals */}
                <div className="bg-emerald-50 dark:bg-emerald-900/20 p-3 rounded-xl border border-emerald-200 dark:border-emerald-800 shadow-sm flex flex-col justify-between min-w-[140px]">
                    <p className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase">Contratos Fechados</p>
                    <div className="flex justify-between items-end">
                        <p className="text-xl font-bold text-emerald-900 dark:text-emerald-100">{metrics.deals}</p>
                        <DollarSign size={16} className="text-emerald-400 mb-1" />
                    </div>
                </div>
            </div>

            {/* ROW 3: CHANNELS (3 ITEMS) - 3 Columns on MD+ */}
            <div className="flex md:grid md:grid-cols-3 gap-3 overflow-x-auto pb-2 md:pb-0">
                {/* 1. Traffic */}
                <div className="bg-white dark:bg-slate-800 p-3 rounded-xl border border-blue-100 dark:border-blue-900/50 shadow-sm flex flex-col justify-between relative overflow-hidden min-w-[160px]">
                    <div className="absolute top-0 left-0 w-1 h-full bg-blue-500"></div>
                    <div className="flex justify-between items-center">
                        <div>
                            <p className="text-[10px] font-bold text-blue-500 uppercase">Tráfego Pago</p>
                            <p className="text-xl font-bold text-slate-800 dark:text-white">{metrics.traffic}</p>
                        </div>
                        <div className="bg-blue-50 dark:bg-blue-900/30 p-2 rounded-lg"><Users size={18} className="text-blue-500" /></div>
                    </div>
                </div>

                {/* 2. Cold Call */}
                <div className="bg-white dark:bg-slate-800 p-3 rounded-xl border border-purple-100 dark:border-purple-900/50 shadow-sm flex flex-col justify-between relative overflow-hidden min-w-[160px]">
                    <div className="absolute top-0 left-0 w-1 h-full bg-purple-500"></div>
                    <div className="flex justify-between items-center">
                        <div>
                            <p className="text-[10px] font-bold text-purple-500 uppercase">Cold Call</p>
                            <p className="text-xl font-bold text-slate-800 dark:text-white">{metrics.coldCall}</p>
                        </div>
                        <div className="bg-purple-50 dark:bg-purple-900/30 p-2 rounded-lg"><Phone size={18} className="text-purple-500" /></div>
                    </div>
                </div>

                {/* 3. Door to Door */}
                <div className="bg-white dark:bg-slate-800 p-3 rounded-xl border border-orange-100 dark:border-orange-900/50 shadow-sm flex flex-col justify-between relative overflow-hidden min-w-[160px]">
                    <div className="absolute top-0 left-0 w-1 h-full bg-orange-500"></div>
                    <div className="flex justify-between items-center">
                        <div>
                            <p className="text-[10px] font-bold text-orange-500 uppercase">Porta a Porta</p>
                            <p className="text-xl font-bold text-slate-800 dark:text-white">{metrics.door}</p>
                        </div>
                        <div className="bg-orange-50 dark:bg-orange-900/30 p-2 rounded-lg"><MapPin size={18} className="text-orange-500" /></div>
                    </div>
                </div>
            </div>
        </div>

      </header>
    </div>
  );
};

export default Pipeline;
