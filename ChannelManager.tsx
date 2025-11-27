
import React, { useState, useRef, useMemo } from 'react';
import { Lead, ChannelType, LeadStatus, PipelineStage, Client } from '../types';
import { generateId } from '../services/mockData';
import { Phone, Mail, MessageCircle, MapPin, FileText, CheckCircle2, Circle, Calendar, DollarSign, Send, Plus, X, Ban, Check, Upload, Download, Trash2, ExternalLink, Eye, Save, UserPlus, Building2, Clock, Users, Megaphone, Target, Briefcase } from 'lucide-react';

interface ChannelManagerProps {
  leads: Lead[];
  updateLead: (updatedLead: Lead) => void;
  addLead: (newLead: Lead) => void;
  convertLeadToClient: (clientData: Omit<Client, 'id' | 'status'>, lead: Lead) => void;
}

const ChannelManager: React.FC<ChannelManagerProps> = ({ leads, updateLead, addLead, convertLeadToClient }) => {
  const [activeTab, setActiveTab] = useState<ChannelType>(ChannelType.TRAFFIC);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // --- DATE FILTER STATE ---
  const [startDate, setStartDate] = useState('2023-01-01');
  const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);

  // --- FILTER LEADS BY DATE FIRST ---
  const leadsInDateRange = useMemo(() => {
    return leads.filter(lead => {
        const leadDate = lead.createdAt.split('T')[0];
        return leadDate >= startDate && leadDate <= endDate;
    });
  }, [leads, startDate, endDate]);
  
  // --- CONVERSION MODAL STATE (Lead -> Client) ---
  const [isConversionModalOpen, setIsConversionModalOpen] = useState(false);
  const [selectedLeadForConversion, setSelectedLeadForConversion] = useState<Lead | null>(null);
  const [conversionData, setConversionData] = useState({
      companyName: '',
      cnpj: '',
      ceoName: '',
      address: '',
      whatsapp: '',
      contractStartDate: '',
      contractValue: ''
  });

  // --- SCHEDULING MODAL STATE ---
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [selectedLeadForScheduling, setSelectedLeadForScheduling] = useState<Lead | null>(null);
  const [scheduleData, setScheduleData] = useState({ date: '', time: '' });

  // --- DETAILS MODAL STATE ---
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [selectedLeadForDetails, setSelectedLeadForDetails] = useState<Lead | null>(null);
  const [detailsNotes, setDetailsNotes] = useState('');

  // New Lead Form State
  const [newLeadData, setNewLeadData] = useState({
      name: '',
      company: '',
      channel: ChannelType.TRAFFIC,
      whatsapp: '',
      email: '',
      address: ''
  });

  // Updated Filter Logic: Show ALL leads for the active channel within the date range
  const filteredLeads = leadsInDateRange.filter((lead) => {
      return lead.channel === activeTab;
  });

  const handleCreateLead = (e: React.FormEvent) => {
      e.preventDefault();
      const lead: Lead = {
          id: generateId(),
          name: newLeadData.name,
          company: newLeadData.company,
          channel: newLeadData.channel,
          status: LeadStatus.IN_PROGRESS,
          dealValue: 0,
          createdAt: new Date().toISOString(),
          whatsapp: newLeadData.whatsapp,
          email: newLeadData.email,
          address: newLeadData.address,
          notes: '',
          trafficProgress: newLeadData.channel === ChannelType.TRAFFIC ? { whatsapp1: false, call1: false, whatsappReport: false } : undefined,
          coldCallProgress: newLeadData.channel === ChannelType.COLD_CALL ? { whatsapp1: false, email1: false, call1: false, whatsapp2: false, email2: false } : undefined,
          doorProgress: newLeadData.channel === ChannelType.DOOR_TO_DOOR ? { visitDone: false } : undefined,
      };
      
      addLead(lead);
      setNewLeadData({ name: '', company: '', channel: activeTab, whatsapp: '', email: '', address: '' });
      setIsModalOpen(false);
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (e) => {
          const text = e.target?.result as string;
          if (!text) return;

          const lines = text.split('\n');
          let importedCount = 0;

          lines.slice(1).forEach(line => {
              if (!line.trim()) return;
              const cols = line.split(/[;,]/).map(c => c.trim().replace(/^"|"$/g, ''));
              
              const name = cols[0];
              const company = cols[1];
              
              if (!name || !company) return;

              const whatsapp = cols[2] || '';
              const email = cols[3] || '';
              const address = cols[4] || '';

              const newLead: Lead = {
                  id: generateId(),
                  name,
                  company,
                  channel: activeTab,
                  status: LeadStatus.IN_PROGRESS,
                  dealValue: 0,
                  createdAt: new Date().toISOString(),
                  whatsapp,
                  email,
                  address,
                  notes: '',
                  trafficProgress: activeTab === ChannelType.TRAFFIC ? { whatsapp1: false, call1: false, whatsappReport: false } : undefined,
                  coldCallProgress: activeTab === ChannelType.COLD_CALL ? { whatsapp1: false, email1: false, call1: false, whatsapp2: false, email2: false } : undefined,
                  doorProgress: activeTab === ChannelType.DOOR_TO_DOOR ? { visitDone: false } : undefined,
              };

              addLead(newLead);
              importedCount++;
          });

          alert(`${importedCount} leads importados com sucesso!`);
      };

      reader.readAsText(file);
      event.target.value = '';
  };

  const triggerFileUpload = () => {
      fileInputRef.current?.click();
  };

  const handleMarkAsLost = (lead: Lead) => {
    updateLead({ ...lead, status: LeadStatus.LOST });
  };

  const handleTrafficStep = (lead: Lead, step: string) => {
    if (!lead.trafficProgress) return;
    const newProgress = { ...lead.trafficProgress, [step]: !((lead.trafficProgress as any)[step]) };
    updateLead({ ...lead, trafficProgress: newProgress });
  };

  const openConversionModal = (lead: Lead) => {
      setSelectedLeadForConversion(lead);
      setConversionData({
          companyName: lead.company || '',
          cnpj: '',
          ceoName: lead.name || '',
          address: lead.address || '',
          whatsapp: lead.whatsapp || '',
          contractStartDate: new Date().toISOString().split('T')[0],
          contractValue: ''
      });
      setIsConversionModalOpen(true);
  };

  const openScheduleModal = (lead: Lead) => {
    setSelectedLeadForScheduling(lead);
    setScheduleData({ date: '', time: '' });
    setIsScheduleModalOpen(true);
  };

  const handleTrafficFinish = (lead: Lead, targetStage: PipelineStage) => {
    if (!lead.trafficProgress) return;
    if (targetStage === PipelineStage.CLOSED_WON) { openConversionModal(lead); return; }
    if (targetStage === PipelineStage.MEETING_SCHEDULED) { openScheduleModal(lead); return; }
    updateLead({ ...lead, status: LeadStatus.QUALIFIED, pipelineStage: targetStage });
  };

  const handleColdCallStep = (lead: Lead, step: string) => {
    if (!lead.coldCallProgress) return;
    const newProgress = { ...lead.coldCallProgress, [step]: !((lead.coldCallProgress as any)[step]) };
    updateLead({ ...lead, coldCallProgress: newProgress });
  };

  const handleColdCallFinish = (lead: Lead, targetStage: PipelineStage) => {
    if (!lead.coldCallProgress) return;
    if (targetStage === PipelineStage.CLOSED_WON) { openConversionModal(lead); return; }
    if (targetStage === PipelineStage.MEETING_SCHEDULED) { openScheduleModal(lead); return; }
    updateLead({ ...lead, status: LeadStatus.QUALIFIED, pipelineStage: targetStage });
  };

  const handleDoorStep = (lead: Lead, step: string) => {
    if (!lead.doorProgress) return;
    const newProgress = { ...lead.doorProgress, [step]: !((lead.doorProgress as any)[step]) };
    updateLead({ ...lead, doorProgress: newProgress });
  };

  const handleDoorFinish = (lead: Lead, targetStage: PipelineStage) => {
    if (!lead.doorProgress) return;
    if (targetStage === PipelineStage.CLOSED_WON) { openConversionModal(lead); return; }
    if (targetStage === PipelineStage.MEETING_SCHEDULED) { openScheduleModal(lead); return; }
    updateLead({ ...lead, status: LeadStatus.QUALIFIED, pipelineStage: targetStage });
  };

  const handleConfirmConversion = (e: React.FormEvent) => {
      e.preventDefault();
      if (!selectedLeadForConversion) return;
      const value = parseFloat(conversionData.contractValue);
      if (isNaN(value) || value < 0) return;

      const newClientData: Omit<Client, 'id' | 'status'> = {
          companyName: conversionData.companyName,
          cnpj: conversionData.cnpj,
          ceoName: conversionData.ceoName,
          address: conversionData.address,
          whatsapp: conversionData.whatsapp,
          contractStartDate: conversionData.contractStartDate,
          contractValue: value
      };
      convertLeadToClient(newClientData, selectedLeadForConversion);
      setIsConversionModalOpen(false);
      setSelectedLeadForConversion(null);
  };

  const handleConfirmSchedule = (e: React.FormEvent) => {
      e.preventDefault();
      if (!selectedLeadForScheduling || !scheduleData.date || !scheduleData.time) return;
      const dateTime = `${scheduleData.date}T${scheduleData.time}:00`;
      updateLead({
          ...selectedLeadForScheduling,
          status: LeadStatus.QUALIFIED,
          pipelineStage: PipelineStage.MEETING_SCHEDULED,
          meetingDate: dateTime
      });
      setIsScheduleModalOpen(false);
      setSelectedLeadForScheduling(null);
      alert("Reunião agendada com sucesso!");
  };

  const openDetails = (lead: Lead) => {
      setSelectedLeadForDetails(lead);
      setDetailsNotes(lead.notes || '');
      setIsDetailsModalOpen(true);
  };

  const saveDetails = () => {
      if (selectedLeadForDetails) {
          updateLead({ ...selectedLeadForDetails, notes: detailsNotes });
          setIsDetailsModalOpen(false);
          setSelectedLeadForDetails(null);
      }
  };

  const handleWhatsAppClick = (phone?: string) => {
      if (!phone) return;
      const cleanPhone = phone.replace(/\D/g, '');
      const fullPhone = cleanPhone.startsWith('55') ? cleanPhone : `55${cleanPhone}`;
      window.open(`https://wa.me/${fullPhone}`, '_blank');
  };

  const getRowStyle = (lead: Lead) => {
      if (lead.status === LeadStatus.LOST) return 'bg-red-50 hover:bg-red-100 border-red-200 dark:bg-red-900/20 dark:border-red-800';
      if (lead.pipelineStage === PipelineStage.CLOSED_WON) return 'bg-emerald-50 hover:bg-emerald-100 border-emerald-200 dark:bg-emerald-900/20 dark:border-emerald-800';
      return 'bg-white hover:bg-slate-50 border-slate-200 dark:bg-slate-800 dark:border-slate-700 dark:hover:bg-slate-700';
  };

  const isFinalized = (lead: Lead) => lead.status === LeadStatus.LOST || lead.status === LeadStatus.QUALIFIED;

  const coldCallSteps = [
    { key: 'whatsapp1', label: 'WA 1', icon: <MessageCircle size={16} /> },
    { key: 'email1', label: 'Email 1', icon: <Mail size={16} /> },
    { key: 'call1', label: 'Call 1', icon: <Phone size={16} /> },
    { key: 'whatsapp2', label: 'WA 2', icon: <MessageCircle size={16} /> },
    { key: 'email2', label: 'Email 2', icon: <Mail size={16} /> },
  ];

  const GridStepOption = ({ active, onClick, label, icon, colorClass = 'emerald' }: any) => (
    <button
        onClick={onClick}
        className={`flex flex-col items-center justify-center gap-2 p-2 rounded-lg border transition-all h-24 group hover:shadow-sm ${
            active 
            ? `bg-${colorClass}-500 border-${colorClass}-600 text-white shadow-sm dark:bg-${colorClass}-600` 
            : `bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-700`
        }`}
    >
        <div className={`p-1.5 rounded-full ${active ? `bg-white/20 text-white` : `bg-slate-100 dark:bg-slate-700 text-slate-400`}`}>
            {active ? (colorClass === 'red' ? icon : <CheckCircle2 size={18} />) : icon}
        </div>
        <span className={`text-[10px] font-bold text-center leading-tight uppercase ${active ? 'text-white' : 'text-slate-500 dark:text-slate-300'}`}>{label}</span>
    </button>
  );

  const TableStepCell = ({ active, onClick, label }: any) => (
    <td className="p-1 text-center align-middle">
      <button 
        onClick={onClick}
        className={`w-full h-12 rounded border flex items-center justify-center transition-colors ${
          active 
          ? 'bg-emerald-500 border-emerald-600 text-white dark:bg-emerald-600' 
          : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-transparent hover:border-slate-300 dark:hover:border-slate-500'
        }`}
        title={label}
      >
        {active ? <Check size={20} strokeWidth={3} /> : <div className="w-2 h-2 rounded-full bg-slate-100 dark:bg-slate-700"></div>}
      </button>
    </td>
  );

  const ContactInfoCell = ({ lead }: { lead: Lead }) => (
      <div className="flex flex-col gap-1.5 text-slate-600 dark:text-slate-300">
        <div className="flex items-center gap-2">
            {lead.whatsapp && (
                <button 
                    onClick={(e) => { e.stopPropagation(); handleWhatsAppClick(lead.whatsapp); }}
                    className="bg-green-500 text-white hover:bg-green-600 p-1.5 rounded-full transition-colors flex-shrink-0"
                    title="Abrir WhatsApp"
                >
                    <MessageCircle size={14} fill="currentColor" className="text-white" />
                </button>
            )}
            <span className="font-mono text-xs">{lead.whatsapp || '-'}</span>
        </div>
        <div className="flex items-center gap-2 pl-1">
            <Mail size={14} className="text-blue-400"/>
            <span className="font-mono text-[10px] truncate max-w-[120px]">{lead.email || '-'}</span>
        </div>
    </div>
  );

  return (
    <div className="p-4 md:p-6 h-full flex flex-col relative animate-fade-in">
      <header className="mb-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Setor Comercial</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm">Prospecção e Qualificação por Canais</p>
          
          {/* DATE PICKER */}
          <div className="bg-white dark:bg-slate-800 p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col md:flex-row items-center gap-2 w-full md:w-fit mt-3">
            <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 px-2">
                <Calendar size={16} />
                <span className="text-xs font-bold uppercase">Período</span>
            </div>
            <div className="flex items-center gap-2 w-full md:w-auto">
                <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="w-full md:w-auto text-xs border border-slate-300 dark:border-slate-600 rounded px-2 py-1 outline-none focus:border-blue-500 text-slate-700 dark:text-slate-300 dark:bg-slate-900" />
                <span className="text-slate-400">-</span>
                <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="w-full md:w-auto text-xs border border-slate-300 dark:border-slate-600 rounded px-2 py-1 outline-none focus:border-blue-500 text-slate-700 dark:text-slate-300 dark:bg-slate-900" />
            </div>
          </div>
        </div>
        
        <div className="flex flex-col sm:flex-row w-full md:w-auto gap-2">
            <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileUpload} 
                className="hidden" 
                accept=".csv"
            />
            <button 
                onClick={triggerFileUpload}
                className="w-full md:w-auto bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 px-4 py-2 rounded-lg flex items-center justify-center gap-2 text-sm font-bold shadow-sm transition-colors"
                title="Formato: Nome, Empresa, Whatsapp, Email, Endereço"
            >
                <Upload size={18} /> Importar CSV
            </button>
            <button 
                onClick={() => setIsModalOpen(true)}
                className="w-full md:w-auto bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center justify-center gap-2 text-sm font-medium shadow-sm transition-colors"
            >
                <Plus size={18} /> Cadastrar Lead
            </button>
        </div>
      </header>

      {/* Tabs */}
      <div className="flex bg-slate-200 dark:bg-slate-700 p-1 rounded-xl mb-6 w-full md:w-fit overflow-x-auto whitespace-nowrap flex-shrink-0">
        <button
          onClick={() => setActiveTab(ChannelType.TRAFFIC)}
          className={`flex-1 md:flex-none px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            activeTab === ChannelType.TRAFFIC ? 'bg-white dark:bg-slate-600 text-blue-600 dark:text-blue-300 shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          Tráfego Pago
        </button>
        <button
          onClick={() => setActiveTab(ChannelType.COLD_CALL)}
          className={`flex-1 md:flex-none px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            activeTab === ChannelType.COLD_CALL ? 'bg-white dark:bg-slate-600 text-blue-600 dark:text-blue-300 shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          Cold Call
        </button>
        <button
          onClick={() => setActiveTab(ChannelType.DOOR_TO_DOOR)}
          className={`flex-1 md:flex-none px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            activeTab === ChannelType.DOOR_TO_DOOR ? 'bg-white dark:bg-slate-600 text-blue-600 dark:text-blue-300 shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          Porta a Porta
        </button>
      </div>

      {/* TRAFFIC TABLE */}
      {activeTab === ChannelType.TRAFFIC && filteredLeads.length > 0 && (
        <div className="hidden md:block bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden mb-8">
           <table className="w-full text-sm text-left">
              <thead className="text-xs text-slate-500 dark:text-slate-400 uppercase bg-slate-100 dark:bg-slate-700/50 border-b border-slate-200 dark:border-slate-700">
                 <tr>
                   <th className="px-4 py-3 font-bold w-1/4">Empresa / Lead</th>
                   <th className="px-4 py-3 font-bold w-1/5">WhatsApp / Email</th>
                   <th className="px-1 py-3 text-center font-bold w-[12%]">1. WhatsApp</th>
                   <th className="px-1 py-3 text-center font-bold w-[12%]">2. Ligação</th>
                   <th className="px-1 py-3 text-center font-bold w-[12%]">3. Relatório</th>
                   <th className="px-4 py-3 text-center font-bold">Ações</th>
                 </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                 {filteredLeads.map((lead) => (
                    <tr key={lead.id} className={`${getRowStyle(lead)} transition-colors`}>
                       <td className="px-4 py-3">
                          <p className="font-bold text-slate-800 dark:text-white">{lead.company}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">{lead.name}</p>
                          {lead.status === LeadStatus.LOST && <span className="text-[10px] font-bold text-red-600 uppercase mt-1 block">Sem Interesse</span>}
                           {lead.pipelineStage === PipelineStage.CLOSED_WON && <span className="text-[10px] font-bold text-emerald-600 uppercase mt-1 block">Contrato Fechado</span>}
                           {lead.pipelineStage === PipelineStage.MEETING_SCHEDULED && <span className="text-[10px] font-bold text-blue-600 uppercase mt-1 block">Reunião Agendada</span>}
                           {lead.pipelineStage === PipelineStage.PROPOSAL_SENT && <span className="text-[10px] font-bold text-purple-600 uppercase mt-1 block">Proposta Enviada</span>}
                       </td>
                       <td className="px-4 py-3"><ContactInfoCell lead={lead} /></td>
                       <TableStepCell active={lead.trafficProgress?.whatsapp1} onClick={() => handleTrafficStep(lead, 'whatsapp1')} label="1. Msg WhatsApp" />
                       <TableStepCell active={lead.trafficProgress?.call1} onClick={() => handleTrafficStep(lead, 'call1')} label="2. Ligação" />
                       <TableStepCell active={lead.trafficProgress?.whatsappReport} onClick={() => handleTrafficStep(lead, 'whatsappReport')} label="3. Relatório" />
                       <td className="px-4 py-3">
                          <div className="flex items-center justify-center gap-1">
                             <button 
                                onClick={() => handleTrafficFinish(lead, PipelineStage.MEETING_SCHEDULED)}
                                disabled={!lead.trafficProgress?.whatsappReport}
                                className={`p-2 rounded border transition-colors ${
                                   lead.trafficProgress?.whatsappReport ? 'bg-blue-50 border-blue-200 text-blue-600 hover:bg-blue-100' : 'bg-slate-50 border-slate-100 text-slate-300 dark:bg-slate-800 dark:border-slate-600'
                                }`}
                                title="Agendar Reunião"
                             ><Calendar size={16} /></button>
                             <button 
                                onClick={() => handleTrafficFinish(lead, PipelineStage.PROPOSAL_SENT)}
                                disabled={!lead.trafficProgress?.whatsappReport}
                                className={`p-2 rounded border transition-colors ${
                                   lead.trafficProgress?.whatsappReport ? 'bg-purple-50 border-purple-200 text-purple-600 hover:bg-purple-100' : 'bg-slate-50 border-slate-100 text-slate-300 dark:bg-slate-800 dark:border-slate-600'
                                }`}
                                title="Enviar Proposta"
                             ><Send size={16} /></button>
                             <button 
                                onClick={() => handleTrafficFinish(lead, PipelineStage.CLOSED_WON)}
                                disabled={!lead.trafficProgress?.whatsappReport}
                                className={`p-2 rounded border transition-colors ${
                                   lead.trafficProgress?.whatsappReport ? 'bg-emerald-50 border-emerald-200 text-emerald-600 hover:bg-emerald-100' : 'bg-slate-50 border-slate-100 text-slate-300 dark:bg-slate-800 dark:border-slate-600'
                                }`}
                                title="Fechar Contrato"
                             ><DollarSign size={16} /></button>
                             <button onClick={() => handleMarkAsLost(lead)} className="p-2 rounded border bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-600 text-slate-400 hover:bg-red-50 hover:text-red-600" title="Sem Interesse"><Ban size={16} /></button>
                             <button onClick={() => openDetails(lead)} className="p-2 rounded border bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-600 text-slate-400 hover:bg-blue-50 hover:text-blue-600 ml-1" title="Ver Detalhes"><Eye size={16} /></button>
                          </div>
                       </td>
                    </tr>
                 ))}
              </tbody>
           </table>
        </div>
      )}

      {/* COLD CALL TABLE */}
      {activeTab === ChannelType.COLD_CALL && filteredLeads.length > 0 && (
        <div className="hidden md:block bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden mb-8">
           <table className="w-full text-sm text-left">
              <thead className="text-xs text-slate-500 dark:text-slate-400 uppercase bg-slate-100 dark:bg-slate-700/50 border-b border-slate-200 dark:border-slate-700">
                 <tr>
                   <th className="px-4 py-3 font-bold w-1/5">Empresa / Lead</th>
                   <th className="px-4 py-3 font-bold w-1/6">WhatsApp / Email</th>
                   <th className="px-1 py-3 text-center font-bold">1. WA</th>
                   <th className="px-1 py-3 text-center font-bold">2. Email</th>
                   <th className="px-1 py-3 text-center font-bold">3. Lig</th>
                   <th className="px-1 py-3 text-center font-bold">4. WA</th>
                   <th className="px-1 py-3 text-center font-bold">5. Email</th>
                   <th className="px-4 py-3 text-center font-bold">Ações</th>
                 </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                 {filteredLeads.map((lead) => (
                    <tr key={lead.id} className={`${getRowStyle(lead)} transition-colors`}>
                       <td className="px-4 py-3">
                          <p className="font-bold text-slate-800 dark:text-white">{lead.company}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">{lead.name}</p>
                          {lead.status === LeadStatus.LOST && <span className="text-[10px] font-bold text-red-600 uppercase mt-1 block">Sem Interesse</span>}
                          {lead.pipelineStage === PipelineStage.CLOSED_WON && <span className="text-[10px] font-bold text-emerald-600 uppercase mt-1 block">Contrato Fechado</span>}
                          {lead.pipelineStage === PipelineStage.MEETING_SCHEDULED && <span className="text-[10px] font-bold text-blue-600 uppercase mt-1 block">Reunião Agendada</span>}
                           {lead.pipelineStage === PipelineStage.PROPOSAL_SENT && <span className="text-[10px] font-bold text-purple-600 uppercase mt-1 block">Proposta Enviada</span>}
                       </td>
                       <td className="px-4 py-3"><ContactInfoCell lead={lead} /></td>
                       <TableStepCell active={lead.coldCallProgress?.whatsapp1} onClick={() => handleColdCallStep(lead, 'whatsapp1')} label="1. WhatsApp" />
                       <TableStepCell active={lead.coldCallProgress?.email1} onClick={() => handleColdCallStep(lead, 'email1')} label="2. Email" />
                       <TableStepCell active={lead.coldCallProgress?.call1} onClick={() => handleColdCallStep(lead, 'call1')} label="3. Ligação" />
                       <TableStepCell active={lead.coldCallProgress?.whatsapp2} onClick={() => handleColdCallStep(lead, 'whatsapp2')} label="4. WhatsApp" />
                       <TableStepCell active={lead.coldCallProgress?.email2} onClick={() => handleColdCallStep(lead, 'email2')} label="5. Email" />
                       <td className="px-4 py-3">
                          <div className="flex items-center justify-center gap-1">
                             <button onClick={() => handleColdCallFinish(lead, PipelineStage.MEETING_SCHEDULED)} className="p-2 rounded border bg-blue-50 border-blue-200 text-blue-600 hover:bg-blue-100" title="Agendar Reunião"><Calendar size={16} /></button>
                             <button onClick={() => handleColdCallFinish(lead, PipelineStage.PROPOSAL_SENT)} className="p-2 rounded border bg-purple-50 border-purple-200 text-purple-600 hover:bg-purple-100" title="Enviar Proposta"><Send size={16} /></button>
                             <button onClick={() => handleColdCallFinish(lead, PipelineStage.CLOSED_WON)} className="p-2 rounded border bg-emerald-50 border-emerald-200 text-emerald-600 hover:bg-emerald-100" title="Fechar Contrato"><DollarSign size={16} /></button>
                             <button onClick={() => handleMarkAsLost(lead)} className="p-2 rounded border bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-600 text-slate-400 hover:bg-red-50 hover:text-red-600" title="Sem Interesse"><Ban size={16} /></button>
                             <button onClick={() => openDetails(lead)} className="p-2 rounded border bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-600 text-slate-400 hover:bg-blue-50 hover:text-blue-600 ml-1" title="Ver Detalhes"><Eye size={16} /></button>
                          </div>
                       </td>
                    </tr>
                 ))}
              </tbody>
           </table>
        </div>
      )}

      {/* DOOR TO DOOR TABLE */}
      {activeTab === ChannelType.DOOR_TO_DOOR && filteredLeads.length > 0 && (
        <div className="hidden md:block bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden mb-8">
           <table className="w-full text-sm text-left">
              <thead className="text-xs text-slate-500 dark:text-slate-400 uppercase bg-slate-100 dark:bg-slate-700/50 border-b border-slate-200 dark:border-slate-700">
                 <tr>
                   <th className="px-4 py-3 font-bold w-1/4">Empresa / Lead</th>
                   <th className="px-4 py-3 font-bold w-1/4">WhatsApp / Endereço</th>
                   <th className="px-4 py-3 font-bold text-center w-1/4">Visita / Status</th>
                   <th className="px-4 py-3 font-bold text-center">Ações</th>
                 </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                 {filteredLeads.map((lead) => (
                    <tr key={lead.id} className={`${getRowStyle(lead)} transition-colors`}>
                       <td className="px-4 py-3">
                          <p className="font-bold text-slate-800 dark:text-white">{lead.company}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">{lead.name}</p>
                          {lead.status === LeadStatus.LOST && <span className="text-[10px] font-bold text-red-600 uppercase">Sem Interesse</span>}
                          {lead.pipelineStage === PipelineStage.CLOSED_WON && (
                             <div className="mt-1">
                                <span className="text-[10px] font-bold text-emerald-600 uppercase block">Contrato Fechado</span>
                                {lead.dealValue > 0 && <span className="text-xs font-bold text-emerald-700">R$ {lead.dealValue.toFixed(2)}</span>}
                             </div>
                          )}
                           {lead.pipelineStage === PipelineStage.MEETING_SCHEDULED && <span className="text-[10px] font-bold text-blue-600 uppercase mt-1 block">Reunião Agendada</span>}
                           {lead.pipelineStage === PipelineStage.PROPOSAL_SENT && <span className="text-[10px] font-bold text-purple-600 uppercase mt-1 block">Proposta Enviada</span>}
                       </td>
                       <td className="px-4 py-3">
                          <div className="flex flex-col gap-1.5 text-slate-600 dark:text-slate-300">
                            <div className="flex items-center gap-2">
                                {lead.whatsapp && (
                                    <button onClick={(e) => { e.stopPropagation(); handleWhatsAppClick(lead.whatsapp); }} className="bg-green-500 text-white p-1.5 rounded-full"><MessageCircle size={14} /></button>
                                )}
                                <span className="font-mono text-xs">{lead.whatsapp || '-'}</span>
                            </div>
                            <div className="flex items-center gap-2 pl-1 text-slate-500 dark:text-slate-400">
                                <MapPin size={14} />
                                <span className="font-mono text-[10px] truncate max-w-[200px]">{lead.address || 'Sem endereço'}</span>
                            </div>
                          </div>
                       </td>
                       <td className="px-4 py-3 text-center align-middle">
                          <div className="flex items-center justify-center gap-2">
                             <button onClick={() => handleDoorStep(lead, 'visitDone')} className={`flex-1 h-12 rounded border flex items-center justify-center transition-colors ${lead.doorProgress?.visitDone ? 'bg-emerald-500 border-emerald-600 text-white' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-300'}`} title="Visita Realizada">
                                {lead.doorProgress?.visitDone ? <Check size={20} strokeWidth={3} /> : "Visita"}
                              </button>
                             <button onClick={() => handleMarkAsLost(lead)} className={`w-12 h-12 rounded border flex items-center justify-center transition-colors ${isFinalized(lead) && lead.status !== LeadStatus.LOST ? 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-300' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-400 hover:bg-red-50 hover:text-red-600'}`} title="Sem Interesse"><Ban size={20} /></button>
                          </div>
                       </td>
                       <td className="px-4 py-3">
                          <div className="flex items-center justify-center gap-1">
                             <button onClick={() => handleDoorFinish(lead, PipelineStage.MEETING_SCHEDULED)} disabled={!lead.doorProgress?.visitDone} className={`p-2 rounded border transition-colors flex items-center gap-2 text-xs font-bold uppercase ${lead.doorProgress?.visitDone ? 'bg-blue-50 border-blue-200 text-blue-600 hover:bg-blue-100' : 'bg-slate-50 border-slate-100 text-slate-300 cursor-not-allowed dark:bg-slate-800 dark:border-slate-600'}`} title="Agendar Reunião"><Calendar size={14} /> Reunião</button>
                             <button onClick={() => handleDoorFinish(lead, PipelineStage.PROPOSAL_SENT)} disabled={!lead.doorProgress.visitDone} className={`p-2 rounded border transition-colors flex items-center gap-2 text-xs font-bold uppercase ${lead.doorProgress?.visitDone ? 'bg-purple-50 border-purple-200 text-purple-600 hover:bg-purple-100' : 'bg-slate-50 border-slate-100 text-slate-300 cursor-not-allowed dark:bg-slate-800 dark:border-slate-600'}`} title="Enviar Proposta"><Send size={14} /> Proposta</button>
                             <button onClick={() => handleDoorFinish(lead, PipelineStage.CLOSED_WON)} className={`p-2 rounded border transition-colors ${isFinalized(lead) && lead.pipelineStage !== PipelineStage.CLOSED_WON ? 'bg-slate-50 border-slate-100 text-slate-300 dark:bg-slate-800 dark:border-slate-600' : 'bg-emerald-50 border-emerald-200 text-emerald-600 hover:bg-emerald-100'}`} title="Fechar Contrato"><DollarSign size={16} /></button>
                             <button onClick={() => openDetails(lead)} className="p-2 rounded border bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-600 text-slate-400 hover:bg-blue-50 hover:text-blue-600 ml-1" title="Ver Detalhes"><Eye size={16} /></button>
                          </div>
                       </td>
                    </tr>
                 ))}
              </tbody>
           </table>
        </div>
      )}

      {/* CARD VIEW AREA (Used for Mobile) */}
      <div className={`grid grid-cols-1 gap-6 overflow-y-auto pb-20 md:hidden`}>
        {filteredLeads.map((lead) => (
          <div key={lead.id} className={`rounded-xl border shadow-sm p-5 flex flex-col h-full ${getRowStyle(lead)} relative group`}>
             <button onClick={() => openDetails(lead)} className="absolute top-4 right-4 text-slate-300 hover:text-blue-500 p-2 z-10"><Eye size={18} /></button>
            <div className="flex justify-between items-start mb-4 border-b border-slate-100 dark:border-slate-700 pb-3 pr-12">
              <div>
                <h3 className="font-bold text-slate-800 dark:text-white text-lg">{lead.name}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">{lead.company}</p>
                {lead.status === LeadStatus.LOST && <span className="text-[10px] font-bold text-red-600 uppercase mt-1 block">Sem Interesse</span>}
                {lead.pipelineStage === PipelineStage.CLOSED_WON && (
                    <div className="mt-1">
                        <span className="text-[10px] font-bold text-emerald-600 uppercase block">Contrato Fechado</span>
                        {lead.dealValue > 0 && <span className="text-xs font-bold text-emerald-700">R$ {lead.dealValue.toFixed(2)}</span>}
                    </div>
                )}
                {lead.pipelineStage === PipelineStage.MEETING_SCHEDULED && <span className="text-[10px] font-bold text-blue-600 uppercase mt-1 block">Reunião Agendada</span>}
                {lead.pipelineStage === PipelineStage.PROPOSAL_SENT && <span className="text-[10px] font-bold text-purple-600 uppercase mt-1 block">Proposta Enviada</span>}
              </div>
            </div>
             <div className="flex flex-col gap-2 mb-4 text-xs text-slate-600 dark:text-slate-300">
                <div className="flex items-center gap-2">
                     {lead.whatsapp && (
                        <button onClick={(e) => { e.stopPropagation(); handleWhatsAppClick(lead.whatsapp); }} className="bg-green-500 text-white p-1.5 rounded-full"><MessageCircle size={14} /></button>
                     )}
                    <span className="font-bold">{lead.whatsapp || '-'}</span>
                </div>
                {activeTab !== ChannelType.DOOR_TO_DOOR ? (
                    <div className="flex items-center gap-1"><Mail size={14} className="text-blue-400"/><span className="truncate max-w-[200px]">{lead.email || '-'}</span></div>
                ) : (
                     <div className="flex items-center gap-1"><MapPin size={14} className="text-slate-400"/><span className="truncate max-w-[200px]">{lead.address || 'Sem endereço'}</span></div>
                )}
            </div>

            <div className="flex-1 flex flex-col justify-between">
              {activeTab === ChannelType.TRAFFIC && lead.trafficProgress && (
                <div className="flex flex-col h-full gap-4">
                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Cadência de Tráfego</p>
                    <div className="grid grid-cols-3 gap-2">
                        <GridStepOption active={lead.trafficProgress.whatsapp1} onClick={() => handleTrafficStep(lead, 'whatsapp1')} label="Whats" icon={<MessageCircle size={16}/>} />
                        <GridStepOption active={lead.trafficProgress.call1} onClick={() => handleTrafficStep(lead, 'call1')} label="Ligação" icon={<Phone size={16}/>} />
                        <GridStepOption active={lead.trafficProgress.whatsappReport} onClick={() => handleTrafficStep(lead, 'whatsappReport')} label="Relatório" icon={<FileText size={16}/>} />
                    </div>
                    <button onClick={() => handleTrafficFinish(lead, PipelineStage.MEETING_SCHEDULED)} disabled={!lead.trafficProgress.whatsappReport} className={`w-full mt-3 py-3 rounded-lg text-xs font-bold flex items-center justify-center gap-2 border transition-colors uppercase tracking-wide ${lead.trafficProgress.whatsappReport ? 'bg-blue-50 border-blue-200 text-blue-700' : 'bg-slate-50 border-slate-200 text-slate-400 cursor-not-allowed'}`}><Calendar size={16} /> Agendar Reunião</button>
                    <button onClick={() => handleTrafficFinish(lead, PipelineStage.PROPOSAL_SENT)} disabled={!lead.trafficProgress.whatsappReport} className={`w-full mt-3 py-3 rounded-lg text-xs font-bold flex items-center justify-center gap-2 border transition-colors uppercase tracking-wide ${lead.trafficProgress.whatsappReport ? 'bg-purple-50 border-purple-200 text-purple-700' : 'bg-slate-50 border-slate-200 text-slate-400 cursor-not-allowed'}`}><Send size={16} /> Enviar Proposta</button>
                  </div>
                  <div className="space-y-2 mt-auto pt-4 border-t border-slate-50 dark:border-slate-700">
                      <button onClick={() => handleTrafficFinish(lead, PipelineStage.CLOSED_WON)} disabled={!lead.trafficProgress.whatsappReport} className={`w-full py-3 rounded-lg text-xs font-bold flex items-center justify-center gap-2 border transition-colors uppercase tracking-wide ${lead.trafficProgress.whatsappReport ? 'bg-emerald-100 border-emerald-300 text-emerald-800' : 'bg-slate-50 border-slate-200 text-slate-400 cursor-not-allowed'}`}><DollarSign size={16} /> Contrato Fechado</button>
                      <button onClick={() => handleMarkAsLost(lead)} className="w-full py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-2 border bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-600 text-slate-500 hover:text-red-700 hover:border-red-200 uppercase tracking-wide"><Ban size={16} /> Sem Interesse</button>
                  </div>
                </div>
              )}
              {activeTab === ChannelType.COLD_CALL && lead.coldCallProgress && (
                <div className="flex flex-col h-full gap-4">
                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Cadência de Contato</p>
                    <div className="grid grid-cols-5 gap-1">
                        {coldCallSteps.map((step) => {
                            const isCompleted = (lead.coldCallProgress as any)[step.key];
                            return <GridStepOption key={step.key} active={isCompleted} onClick={() => handleColdCallStep(lead, step.key)} label={step.label} icon={step.icon} />
                        })}
                    </div>
                    <button onClick={() => handleColdCallFinish(lead, PipelineStage.MEETING_SCHEDULED)} className="w-full mt-3 py-3 rounded-lg text-xs font-bold flex items-center justify-center gap-2 border bg-blue-50 border-blue-200 text-blue-700 uppercase tracking-wide"><Calendar size={16} /> Agendar Reunião</button>
                    <button onClick={() => handleColdCallFinish(lead, PipelineStage.PROPOSAL_SENT)} className="w-full mt-3 py-3 rounded-lg text-xs font-bold flex items-center justify-center gap-2 border bg-purple-50 border-purple-200 text-purple-700 uppercase tracking-wide"><Send size={16} /> Enviar Proposta</button>
                  </div>
                  <div className="space-y-2 mt-auto pt-4 border-t border-slate-50 dark:border-slate-700">
                      <button onClick={() => handleColdCallFinish(lead, PipelineStage.CLOSED_WON)} className="w-full py-3 rounded-lg text-xs font-bold flex items-center justify-center gap-2 border bg-emerald-100 border-emerald-300 text-emerald-800 uppercase tracking-wide"><DollarSign size={16} /> Contrato Fechado</button>
                       <button onClick={() => handleMarkAsLost(lead)} className="w-full py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-2 border bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-600 text-slate-500 hover:text-red-700 hover:border-red-200 uppercase tracking-wide"><Ban size={16} /> Sem Interesse</button>
                  </div>
                </div>
              )}
              {activeTab === ChannelType.DOOR_TO_DOOR && lead.doorProgress && (
                <div className="flex flex-col h-full gap-4">
                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Ações de Campo</p>
                    <div className="grid grid-cols-2 gap-2">
                        <GridStepOption active={lead.doorProgress.visitDone} onClick={() => handleDoorStep(lead, 'visitDone')} label="Visita Realizada" icon={<MapPin size={18}/>} />
                         <GridStepOption active={lead.status === LeadStatus.LOST} onClick={() => handleMarkAsLost(lead)} label="Sem Interesse" icon={<Ban size={18}/>} colorClass="red" />
                        <button onClick={() => handleDoorFinish(lead, PipelineStage.MEETING_SCHEDULED)} disabled={!lead.doorProgress.visitDone} className={`flex flex-col items-center justify-center gap-2 p-2 rounded-lg border transition-all h-24 group hover:shadow-sm ${!lead.doorProgress.visitDone ? 'bg-slate-50 border-slate-200 text-slate-300 cursor-not-allowed' : 'bg-blue-50 border-blue-200 text-blue-700'}`}><div className={`p-1.5 rounded-full ${!lead.doorProgress.visitDone ? 'bg-slate-100' : 'bg-blue-100'}`}><Calendar size={18} /></div><span className="text-[10px] font-bold text-center leading-tight uppercase">Agendar Reunião</span></button>
                        <button onClick={() => handleDoorFinish(lead, PipelineStage.PROPOSAL_SENT)} disabled={!lead.doorProgress.visitDone} className={`flex flex-col items-center justify-center gap-2 p-2 rounded-lg border transition-all h-24 group hover:shadow-sm ${!lead.doorProgress.visitDone ? 'bg-slate-50 border-slate-200 text-slate-300 cursor-not-allowed' : 'bg-purple-50 border-purple-200 text-purple-700'}`}><div className={`p-1.5 rounded-full ${!lead.doorProgress.visitDone ? 'bg-slate-100' : 'bg-purple-100'}`}><Send size={18} /></div><span className="text-[10px] font-bold text-center leading-tight uppercase">Enviar Proposta</span></button>
                    </div>
                  </div>
                  <div className={`space-y-2 mt-auto pt-4 border-t border-slate-50 dark:border-slate-700 transition-all duration-300 ${(!lead.doorProgress.visitDone && !isFinalized(lead)) ? 'opacity-40 pointer-events-none grayscale' : ''}`}>
                      <button onClick={() => handleDoorFinish(lead, PipelineStage.CLOSED_WON)} className={`w-full py-3 rounded-lg text-xs font-bold flex items-center justify-center gap-2 border transition-all uppercase tracking-wide ${isFinalized(lead) && lead.pipelineStage !== PipelineStage.CLOSED_WON ? 'bg-slate-50 border-slate-200 text-slate-300 cursor-not-allowed' : 'bg-emerald-100 border-emerald-300 text-emerald-800 hover:bg-emerald-200'}`}><DollarSign size={16} /> Contrato Fechado</button>
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* MODALS */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-xl w-full max-w-md animate-scale-up">
                <div className="p-4 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center">
                    <h3 className="text-lg font-bold text-slate-800 dark:text-white">Cadastrar Novo Lead</h3>
                    <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600"><X size={20} /></button>
                </div>
                <form onSubmit={handleCreateLead} className="p-4 space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Nome da Empresa</label>
                        <input type="text" required className="w-full border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 outline-none focus:border-blue-500 dark:bg-slate-900 dark:text-white" placeholder="Razão Social" value={newLeadData.company} onChange={(e) => setNewLeadData({...newLeadData, company: e.target.value})} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Nome do Decisor</label>
                        <input type="text" required className="w-full border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 outline-none focus:border-blue-500 dark:bg-slate-900 dark:text-white" placeholder="Nome Completo" value={newLeadData.name} onChange={(e) => setNewLeadData({...newLeadData, name: e.target.value})} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">WhatsApp</label>
                        <input type="text" className="w-full border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 outline-none focus:border-blue-500 dark:bg-slate-900 dark:text-white" placeholder="(00) 00000-0000" value={newLeadData.whatsapp} onChange={(e) => setNewLeadData({...newLeadData, whatsapp: e.target.value})} />
                    </div>
                    
                    {activeTab !== ChannelType.DOOR_TO_DOOR && (
                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Email</label>
                            <input type="email" className="w-full border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 outline-none focus:border-blue-500 dark:bg-slate-900 dark:text-white" placeholder="email@empresa.com" value={newLeadData.email} onChange={(e) => setNewLeadData({...newLeadData, email: e.target.value})} />
                        </div>
                    )}
                    
                    <div>
                         <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Endereço Completo</label>
                         <input type="text" className="w-full border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 outline-none focus:border-blue-500 dark:bg-slate-900 dark:text-white" placeholder="Rua, Número - Bairro" value={newLeadData.address} onChange={(e) => setNewLeadData({...newLeadData, address: e.target.value})} />
                    </div>

                    <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg transition-colors mt-2">Salvar Lead</button>
                </form>
            </div>
        </div>
      )}

      {/* CONVERSION MODAL */}
      {isConversionModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
             <div className="bg-white dark:bg-slate-800 rounded-xl shadow-xl w-full max-w-lg animate-scale-up">
                <div className="p-4 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center bg-emerald-50 dark:bg-emerald-900/20">
                    <h3 className="text-lg font-bold text-emerald-800 dark:text-emerald-400">Parabéns! Venda Realizada 🚀</h3>
                    <button onClick={() => setIsConversionModalOpen(false)} className="text-emerald-800 dark:text-emerald-400 hover:text-emerald-900"><X size={20} /></button>
                </div>
                <div className="p-4">
                    <p className="text-sm text-slate-600 dark:text-slate-300 mb-4">Complete os dados para registrar o contrato e criar o acesso do cliente.</p>
                    <form onSubmit={handleConfirmConversion} className="space-y-3">
                        <div className="grid grid-cols-2 gap-3">
                            <div><label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Empresa</label><input required className="w-full border border-slate-300 dark:border-slate-600 rounded p-2 text-sm dark:bg-slate-900 dark:text-white" value={conversionData.companyName} onChange={(e) => setConversionData({...conversionData, companyName: e.target.value})} /></div>
                            <div><label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">CNPJ</label><input required className="w-full border border-slate-300 dark:border-slate-600 rounded p-2 text-sm dark:bg-slate-900 dark:text-white" value={conversionData.cnpj} onChange={(e) => setConversionData({...conversionData, cnpj: e.target.value})} placeholder="00.000.000/0000-00"/></div>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div><label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Decisor</label><input required className="w-full border border-slate-300 dark:border-slate-600 rounded p-2 text-sm dark:bg-slate-900 dark:text-white" value={conversionData.ceoName} onChange={(e) => setConversionData({...conversionData, ceoName: e.target.value})} /></div>
                            <div><label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">WhatsApp</label><input required className="w-full border border-slate-300 dark:border-slate-600 rounded p-2 text-sm dark:bg-slate-900 dark:text-white" value={conversionData.whatsapp} onChange={(e) => setConversionData({...conversionData, whatsapp: e.target.value})} /></div>
                        </div>
                        <div><label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Endereço</label><input required className="w-full border border-slate-300 dark:border-slate-600 rounded p-2 text-sm dark:bg-slate-900 dark:text-white" value={conversionData.address} onChange={(e) => setConversionData({...conversionData, address: e.target.value})} /></div>
                         <div className="grid grid-cols-2 gap-3">
                            <div><label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Data Início</label><input type="date" required className="w-full border border-slate-300 dark:border-slate-600 rounded p-2 text-sm dark:bg-slate-900 dark:text-white" value={conversionData.contractStartDate} onChange={(e) => setConversionData({...conversionData, contractStartDate: e.target.value})} /></div>
                            <div><label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Valor Mensal (R$)</label><input type="number" required className="w-full border border-slate-300 dark:border-slate-600 rounded p-2 text-sm font-bold text-emerald-600 dark:bg-slate-900" placeholder="0.00" value={conversionData.contractValue} onChange={(e) => setConversionData({...conversionData, contractValue: e.target.value})} /></div>
                        </div>
                        <button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-lg mt-2">Confirmar e Cadastrar</button>
                    </form>
                </div>
            </div>
        </div>
      )}

      {/* SCHEDULE MODAL */}
      {isScheduleModalOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
              <div className="bg-white dark:bg-slate-800 rounded-xl shadow-xl w-full max-w-sm animate-scale-up">
                  <div className="p-4 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center">
                      <h3 className="text-lg font-bold text-slate-800 dark:text-white">Agendar Reunião</h3>
                      <button onClick={() => setIsScheduleModalOpen(false)} className="text-slate-400 hover:text-slate-600"><X size={20} /></button>
                  </div>
                  <form onSubmit={handleConfirmSchedule} className="p-4 space-y-4">
                      <div>
                          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Data</label>
                          <input type="date" required className="w-full border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 outline-none dark:bg-slate-900 dark:text-white" value={scheduleData.date} onChange={(e) => setScheduleData({...scheduleData, date: e.target.value})} />
                      </div>
                      <div>
                          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Horário</label>
                          <input type="time" required className="w-full border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 outline-none dark:bg-slate-900 dark:text-white" value={scheduleData.time} onChange={(e) => setScheduleData({...scheduleData, time: e.target.value})} />
                      </div>
                      <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 rounded-lg transition-colors">Confirmar Agendamento</button>
                  </form>
              </div>
          </div>
      )}

      {/* DETAILS MODAL */}
      {isDetailsModalOpen && selectedLeadForDetails && (
          <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
              <div className="bg-white dark:bg-slate-800 rounded-xl shadow-xl w-full max-w-2xl animate-scale-up max-h-[90vh] overflow-y-auto">
                   <div className="p-4 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center bg-slate-50 dark:bg-slate-700/30">
                      <div className="flex items-center gap-3">
                          <div className="bg-blue-100 dark:bg-blue-900/30 p-2 rounded-lg text-blue-600 dark:text-blue-300">
                              <Briefcase size={20} />
                          </div>
                          <div>
                              <h3 className="text-lg font-bold text-slate-800 dark:text-white">{selectedLeadForDetails.company}</h3>
                              <p className="text-xs text-slate-500 dark:text-slate-400">{selectedLeadForDetails.name}</p>
                          </div>
                      </div>
                      <button onClick={() => setIsDetailsModalOpen(false)} className="text-slate-400 hover:text-slate-600"><X size={20} /></button>
                  </div>
                  
                  <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-4">
                          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 dark:border-slate-700 pb-2">Dados de Contato</h4>
                          <div className="space-y-3">
                              <div className="flex items-center gap-3">
                                  <Phone size={16} className="text-slate-400" />
                                  <span className="text-sm font-mono text-slate-700 dark:text-slate-300">{selectedLeadForDetails.whatsapp || '-'}</span>
                              </div>
                              <div className="flex items-center gap-3">
                                  <Mail size={16} className="text-slate-400" />
                                  <span className="text-sm text-slate-700 dark:text-slate-300">{selectedLeadForDetails.email || '-'}</span>
                              </div>
                              <div className="flex items-start gap-3">
                                  <MapPin size={16} className="text-slate-400 mt-1" />
                                  <span className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{selectedLeadForDetails.address || 'Endereço não cadastrado.'}</span>
                              </div>
                          </div>
                      </div>

                      <div className="space-y-4">
                           <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 dark:border-slate-700 pb-2">Status do Funil</h4>
                           <div className="space-y-2">
                               <div className="flex justify-between text-sm">
                                   <span className="text-slate-500 dark:text-slate-400">Canal:</span>
                                   <span className="font-bold text-slate-800 dark:text-white">{selectedLeadForDetails.channel}</span>
                               </div>
                               <div className="flex justify-between text-sm">
                                   <span className="text-slate-500 dark:text-slate-400">Etapa:</span>
                                   <span className={`font-bold px-2 py-0.5 rounded text-xs ${
                                       selectedLeadForDetails.pipelineStage === PipelineStage.CLOSED_WON ? 'bg-green-100 text-green-700' :
                                       selectedLeadForDetails.status === LeadStatus.LOST ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'
                                   }`}>
                                       {selectedLeadForDetails.pipelineStage || selectedLeadForDetails.status}
                                   </span>
                               </div>
                               <div className="flex justify-between text-sm">
                                   <span className="text-slate-500 dark:text-slate-400">Criado em:</span>
                                   <span className="text-slate-700 dark:text-slate-300">{new Date(selectedLeadForDetails.createdAt).toLocaleDateString('pt-BR')}</span>
                               </div>
                           </div>
                      </div>

                      <div className="col-span-1 md:col-span-2 mt-2">
                          <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-2">Observações / Histórico</label>
                          <textarea 
                              className="w-full border border-slate-300 dark:border-slate-600 rounded-lg p-3 text-sm h-32 outline-none focus:border-blue-500 dark:bg-slate-900 dark:text-white"
                              placeholder="Digite aqui anotações sobre o lead..."
                              value={detailsNotes}
                              onChange={(e) => setDetailsNotes(e.target.value)}
                          ></textarea>
                      </div>
                  </div>
                  
                  <div className="p-4 border-t border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-700/30 flex justify-end">
                      <button onClick={saveDetails} className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg text-sm font-bold flex items-center gap-2">
                          <Save size={16} /> Salvar Alterações
                      </button>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};

export default ChannelManager;
