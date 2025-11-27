
import React, { useState, useMemo } from 'react';
import { Lead, PipelineStage, LeadStatus, ChannelType } from '../types';
import { DollarSign, Calendar, CheckCircle, ExternalLink, Link as LinkIcon, Filter } from 'lucide-react';

interface KanbanBoardProps {
  leads: Lead[];
  updateLead: (lead: Lead) => void;
  webhookUrl?: string;
}

const KanbanBoard: React.FC<KanbanBoardProps> = ({ leads, updateLead, webhookUrl }) => {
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

  const pipelineLeads = filteredLeadsByDate.filter(l => l.status === LeadStatus.QUALIFIED && l.pipelineStage);

  const triggerWebhook = async (lead: Lead) => {
      if (!webhookUrl) return;

      setWebhookStatus('sending');
      setShowWebhookToast(true);

      try {
          await fetch(webhookUrl, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(lead)
          });
          setWebhookStatus('success');
      } catch (error) {
          console.error("Webhook failed", error);
          setWebhookStatus('error');
      }

      setTimeout(() => setShowWebhookToast(false), 3000);
  };

  const handleMoveStage = (lead: Lead, nextStage: PipelineStage) => {
    const updatedLead = { ...lead, pipelineStage: nextStage };
    if (nextStage === PipelineStage.CLOSED_WON) {
        if (webhookUrl) triggerWebhook(updatedLead);
    }
    updateLead(updatedLead);
  };

  const getColumnLeads = (stage: PipelineStage) => pipelineLeads.filter(l => l.pipelineStage === stage);

  const renderCard = (lead: Lead) => (
    <div key={lead.id} className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow-sm border border-slate-200 dark:border-slate-700 mb-3 cursor-grab hover:shadow-md transition-shadow animate-scale-up">
      <div className="flex justify-between items-start mb-2">
        <span className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase ${
            lead.channel === 'TRAFFIC' ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/50 dark:text-blue-300' :
            lead.channel === 'COLD_CALL' ? 'bg-purple-100 text-purple-600 dark:bg-purple-900/50 dark:text-purple-300' :
            'bg-orange-100 text-orange-600 dark:bg-orange-900/50 dark:text-orange-300'
        }`}>
            {lead.channel === 'TRAFFIC' ? 'Tráfego' : lead.channel === 'COLD_CALL' ? 'Cold Call' : 'Porta a Porta'}
        </span>
        <span className="text-slate-400 text-xs">ID: {lead.id.slice(0,4)}</span>
      </div>
      <h4 className="font-bold text-slate-800 dark:text-white">{lead.company}</h4>
      <p className="text-sm text-slate-500 dark:text-slate-400 mb-3">{lead.name}</p>
      
      <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-700 pt-3">
        <div className="flex items-center text-slate-700 dark:text-slate-300 font-medium text-sm">
            <DollarSign size={14} className="mr-1 text-slate-400"/>
            {lead.dealValue > 0 ? lead.dealValue.toLocaleString('pt-BR', {style: 'currency', currency: 'BRL'}) : '-'}
        </div>
        
        <div className="flex gap-1">
            {lead.pipelineStage === PipelineStage.MEETING_SCHEDULED && (
                <button onClick={() => handleMoveStage(lead, PipelineStage.PROPOSAL_SENT)} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded text-blue-600 dark:text-blue-400" title="Enviar Proposta">
                    <ExternalLink size={16} />
                </button>
            )}
            {lead.pipelineStage === PipelineStage.PROPOSAL_SENT && (
                <button onClick={() => handleMoveStage(lead, PipelineStage.CLOSED_WON)} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded text-green-600 dark:text-green-400" title="Fechar Venda">
                    <CheckCircle size={16} />
                </button>
            )}
        </div>
      </div>
    </div>
  );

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
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Pipeline Kanban</h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm">Gestão Visual do Fluxo de Vendas</p>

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
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 h-full overflow-auto pb-10">
            <div className="bg-slate-100 dark:bg-slate-800/50 p-4 rounded-xl h-min min-h-[400px]">
                <div className="flex items-center justify-between mb-4"><h3 className="font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2"><Calendar size={18} /> Reunião Agendada</h3><span className="bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 text-xs px-2 py-1 rounded-full font-bold">{getColumnLeads(PipelineStage.MEETING_SCHEDULED).length}</span></div>
                {getColumnLeads(PipelineStage.MEETING_SCHEDULED).map(renderCard)}
                {getColumnLeads(PipelineStage.MEETING_SCHEDULED).length === 0 && <div className="text-center py-10 text-slate-400 text-sm border border-dashed border-slate-300 dark:border-slate-600 rounded-lg">Sem reuniões no período</div>}
            </div>
            <div className="bg-slate-100 dark:bg-slate-800/50 p-4 rounded-xl h-min min-h-[400px]">
                <div className="flex items-center justify-between mb-4"><h3 className="font-bold text-blue-700 dark:text-blue-400 flex items-center gap-2"><ExternalLink size={18} /> Proposta Enviada</h3><span className="bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-300 text-xs px-2 py-1 rounded-full font-bold">{getColumnLeads(PipelineStage.PROPOSAL_SENT).length}</span></div>
                {getColumnLeads(PipelineStage.PROPOSAL_SENT).map(renderCard)}
            </div>
            <div className="bg-slate-100 dark:bg-slate-800/50 p-4 rounded-xl h-min min-h-[400px]">
                <div className="flex items-center justify-between mb-4"><h3 className="font-bold text-green-700 dark:text-green-400 flex items-center gap-2"><CheckCircle size={18} /> Contrato Fechado</h3><span className="bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-300 text-xs px-2 py-1 rounded-full font-bold">{getColumnLeads(PipelineStage.CLOSED_WON).length}</span></div>
                {getColumnLeads(PipelineStage.CLOSED_WON).map(renderCard)}
            </div>
        </div>
    </div>
  );
};

export default KanbanBoard;
