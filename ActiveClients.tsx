
import React, { useState, useMemo } from 'react';
import { Client, ClientStatus, EndReason } from '../types';
import { generateId } from '../services/mockData';
import { Plus, X, Building2, Calendar, Phone, MapPin, User, Search, AlertTriangle, Clock, Slash, TrendingUp, MoreVertical } from 'lucide-react';

interface ActiveClientsProps {
  clients: Client[];
  addClient: (client: Client) => void;
  updateClient: (client: Client) => void;
}

const ActiveClients: React.FC<ActiveClientsProps> = ({ clients, addClient, updateClient }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // State for Termination Modal
  const [terminationModal, setTerminationModal] = useState<{ isOpen: boolean, clientId: string | null }>({
      isOpen: false,
      clientId: null
  });

  const [searchTerm, setSearchTerm] = useState('');

  const [newClient, setNewClient] = useState({
    companyName: '',
    cnpj: '',
    ceoName: '',
    address: '',
    whatsapp: '',
    contractStartDate: '',
    contractValue: ''
  });

  // Calculate Total MRR (Monthly Recurring Revenue)
  const totalMRR = useMemo(() => {
    return clients
      .filter(c => c.status === 'ACTIVE')
      .reduce((acc, curr) => acc + curr.contractValue, 0);
  }, [clients]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const client: Client = {
      id: generateId(),
      companyName: newClient.companyName,
      cnpj: newClient.cnpj,
      ceoName: newClient.ceoName,
      address: newClient.address,
      whatsapp: newClient.whatsapp,
      contractStartDate: newClient.contractStartDate,
      contractValue: parseFloat(newClient.contractValue) || 0,
      status: 'ACTIVE'
    };
    addClient(client);
    setNewClient({
      companyName: '',
      cnpj: '',
      ceoName: '',
      address: '',
      whatsapp: '',
      contractStartDate: '',
      contractValue: ''
    });
    setIsModalOpen(false);
  };

  const handleTerminateClick = (clientId: string) => {
      setTerminationModal({ isOpen: true, clientId });
  };

  const confirmTermination = (reason: EndReason) => {
      if (!terminationModal.clientId) return;
      
      const client = clients.find(c => c.id === terminationModal.clientId);
      if (client) {
          const newStatus: ClientStatus = reason === 'TIME' ? 'COMPLETED' : 'CHURNED';
          
          updateClient({
              ...client,
              status: newStatus,
              endReason: reason,
              endDate: new Date().toISOString() // Save the date when contract ended
          });
      }
      setTerminationModal({ isOpen: false, clientId: null });
  };

  const filteredClients = clients.filter(client => 
    client.companyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    client.ceoName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatCurrency = (val: number) => 
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

  const formatDate = (dateStr: string) => {
    if (!dateStr) return '-';
    return new Date(dateStr).toLocaleDateString('pt-BR');
  };

  const renderStatus = (client: Client) => {
      if (client.status === 'ACTIVE') {
          return (
            <span className="inline-block px-2 py-1 rounded-full text-[10px] font-bold bg-green-100 text-green-700 uppercase tracking-wide">
                Ativo
            </span>
          );
      }
      if (client.status === 'COMPLETED') {
        return (
          <span className="inline-block px-2 py-1 rounded-full text-[10px] font-bold bg-blue-100 text-blue-700 uppercase tracking-wide flex items-center gap-1 w-fit">
              <Clock size={10} /> Finalizado
          </span>
        );
      }
      if (client.status === 'CHURNED') {
        return (
            <span className="inline-block px-2 py-1 rounded-full text-[10px] font-bold bg-red-100 text-red-700 uppercase tracking-wide flex items-center gap-1 w-fit">
                <Slash size={10} /> Rescisão
            </span>
          );
      }
  };

  return (
    <div className="p-4 md:p-6 h-full flex flex-col animate-fade-in relative">
      <header className="mb-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Clientes Ativos</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm">Gestão da base atual e contratos.</p>
        </div>
        
        <div className="flex flex-col md:flex-row items-center gap-3 w-full md:w-auto">
            <div className="relative w-full md:w-64">
                <Search className="absolute left-3 top-2.5 text-slate-400" size={18} />
                <input 
                    type="text" 
                    placeholder="Buscar cliente..." 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg outline-none focus:border-blue-500 text-sm dark:bg-slate-800 dark:text-white"
                />
            </div>
            <button 
                onClick={() => setIsModalOpen(true)}
                className="w-full md:w-auto bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center justify-center gap-2 text-sm font-medium shadow-sm transition-colors whitespace-nowrap"
            >
                <Plus size={18} /> Novo Cliente
            </button>
        </div>
      </header>

      {/* MRR Card */}
      <div className="mb-6 bg-gradient-to-r from-blue-600 to-blue-800 rounded-xl p-6 text-white shadow-lg flex items-center justify-between">
          <div>
              <p className="text-blue-100 text-xs font-bold uppercase tracking-wider mb-1">MRR Total (Receita Recorrente)</p>
              <h2 className="text-3xl font-bold">{formatCurrency(totalMRR)}</h2>
              <p className="text-xs text-blue-200 mt-1">Soma de todos os contratos ativos na base.</p>
          </div>
          <div className="bg-white/20 p-3 rounded-xl backdrop-blur-sm">
              <TrendingUp size={32} className="text-white" />
          </div>
      </div>

      {/* DESKTOP TABLE VIEW */}
      <div className="hidden md:block bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
        <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[800px]">
                <thead>
                    <tr className="bg-slate-50 dark:bg-slate-700/50 border-b border-slate-200 dark:border-slate-700">
                        <th className="p-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Empresa / CEO</th>
                        <th className="p-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Contato</th>
                        <th className="p-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Contrato</th>
                        <th className="p-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Valor Mensal</th>
                        <th className="p-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase text-center">Status</th>
                        <th className="p-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase text-center">Cancelamento</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                    {filteredClients.map((client) => (
                        <tr key={client.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                            <td className="p-4">
                                <div className="flex items-start gap-3">
                                    <div className={`p-2 rounded-lg ${client.status === 'ACTIVE' ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-300' : 'bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500'}`}>
                                        <Building2 size={20} />
                                    </div>
                                    <div>
                                        <p className="font-bold text-slate-800 dark:text-white text-sm">{client.companyName}</p>
                                        <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5">
                                            <User size={12} /> {client.ceoName}
                                        </p>
                                        <p className="text-[10px] text-slate-400 mt-1">CNPJ: {client.cnpj}</p>
                                    </div>
                                </div>
                            </td>
                            <td className="p-4">
                                <div className="space-y-1">
                                    <p className="text-xs text-slate-600 dark:text-slate-300 flex items-center gap-1">
                                        <Phone size={12} className="text-green-500" /> {client.whatsapp}
                                    </p>
                                    <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1 truncate max-w-[150px]" title={client.address}>
                                        <MapPin size={12} className="text-slate-400" /> {client.address}
                                    </p>
                                </div>
                            </td>
                            <td className="p-4">
                                <div className="flex items-center gap-1 text-slate-600 dark:text-slate-300 text-sm">
                                    <Calendar size={14} className="text-slate-400"/>
                                    {formatDate(client.contractStartDate)}
                                </div>
                            </td>
                            <td className="p-4">
                                <span className="font-mono text-slate-700 dark:text-slate-200 font-medium">
                                    {formatCurrency(client.contractValue)}
                                </span>
                            </td>
                            <td className="p-4 text-center">
                                {renderStatus(client)}
                            </td>
                            <td className="p-4 text-center">
                                <button 
                                    onClick={() => handleTerminateClick(client.id)}
                                    disabled={client.status !== 'ACTIVE'}
                                    className={`p-2 rounded-full transition-colors ${
                                        client.status === 'ACTIVE' 
                                        ? 'text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20' 
                                        : 'text-slate-200 dark:text-slate-600 cursor-not-allowed'
                                    }`}
                                    title="Finalizar Contrato"
                                >
                                    <X size={18} />
                                </button>
                            </td>
                        </tr>
                    ))}
                    {filteredClients.length === 0 && (
                        <tr>
                            <td colSpan={6} className="p-8 text-center text-slate-400 text-sm">
                                Nenhum cliente encontrado.
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
      </div>

      {/* MOBILE CARD VIEW */}
      <div className="md:hidden space-y-4 pb-20">
        {filteredClients.map((client) => (
            <div key={client.id} className="bg-white dark:bg-slate-800 p-4 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 flex flex-col gap-3 relative">
                 <button 
                    onClick={() => handleTerminateClick(client.id)}
                    disabled={client.status !== 'ACTIVE'}
                    className={`absolute top-4 right-4 p-2 rounded-full transition-colors ${
                        client.status === 'ACTIVE' 
                        ? 'bg-slate-50 dark:bg-slate-700 text-slate-400 hover:text-red-500 hover:bg-red-50' 
                        : 'hidden'
                    }`}
                >
                    <X size={16} />
                </button>

                <div className="flex items-start gap-3">
                    <div className={`p-3 rounded-xl ${client.status === 'ACTIVE' ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-300' : 'bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500'}`}>
                        <Building2 size={24} />
                    </div>
                    <div className="pr-8">
                        <h3 className="font-bold text-slate-800 dark:text-white">{client.companyName}</h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{client.ceoName}</p>
                        <div className="mt-1">{renderStatus(client)}</div>
                    </div>
                </div>
                
                <div className="grid grid-cols-2 gap-3 border-t border-slate-100 dark:border-slate-700 pt-3">
                    <div>
                        <p className="text-[10px] text-slate-400 uppercase font-bold">Início</p>
                        <p className="text-sm font-medium text-slate-700 dark:text-slate-300 flex items-center gap-1">
                           <Calendar size={12} className="text-slate-400"/> {formatDate(client.contractStartDate)}
                        </p>
                    </div>
                    <div>
                        <p className="text-[10px] text-slate-400 uppercase font-bold">Valor</p>
                        <p className="text-sm font-bold text-slate-700 dark:text-slate-300">{formatCurrency(client.contractValue)}</p>
                    </div>
                </div>

                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-700/30 p-2 rounded-lg">
                    <Phone size={14} className="text-green-500" />
                    <span>{client.whatsapp}</span>
                </div>
            </div>
        ))}
        {filteredClients.length === 0 && (
            <p className="text-center text-slate-400 text-sm py-10">Nenhum cliente encontrado.</p>
        )}
      </div>

      {/* New Client Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-xl w-full max-w-2xl animate-scale-up max-h-[90vh] overflow-y-auto">
                <div className="p-4 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center sticky top-0 bg-white dark:bg-slate-800 z-10">
                    <h3 className="text-lg font-bold text-slate-800 dark:text-white">Cadastrar Cliente Ativo</h3>
                    <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                        <X size={20} />
                    </button>
                </div>
                
                <form onSubmit={handleSubmit} className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="col-span-1 md:col-span-2">
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Nome da Empresa</label>
                        <input 
                            required
                            type="text" 
                            className="w-full border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 outline-none focus:border-blue-500 dark:bg-slate-900 dark:text-white"
                            placeholder="Razão Social ou Fantasia"
                            value={newClient.companyName}
                            onChange={(e) => setNewClient({...newClient, companyName: e.target.value})}
                        />
                    </div>
                    
                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">CNPJ</label>
                        <input 
                            required
                            type="text" 
                            className="w-full border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 outline-none focus:border-blue-500 dark:bg-slate-900 dark:text-white"
                            placeholder="00.000.000/0001-00"
                            value={newClient.cnpj}
                            onChange={(e) => setNewClient({...newClient, cnpj: e.target.value})}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Nome do CEO / Decisor</label>
                        <input 
                            required
                            type="text" 
                            className="w-full border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 outline-none focus:border-blue-500 dark:bg-slate-900 dark:text-white"
                            placeholder="Nome Completo"
                            value={newClient.ceoName}
                            onChange={(e) => setNewClient({...newClient, ceoName: e.target.value})}
                        />
                    </div>

                    <div className="col-span-1 md:col-span-2">
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Endereço Completo</label>
                        <input 
                            required
                            type="text" 
                            className="w-full border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 outline-none focus:border-blue-500 dark:bg-slate-900 dark:text-white"
                            placeholder="Rua, Número, Bairro, Cidade - UF"
                            value={newClient.address}
                            onChange={(e) => setNewClient({...newClient, address: e.target.value})}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">WhatsApp</label>
                        <input 
                            required
                            type="text" 
                            className="w-full border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 outline-none focus:border-blue-500 dark:bg-slate-900 dark:text-white"
                            placeholder="(00) 00000-0000"
                            value={newClient.whatsapp}
                            onChange={(e) => setNewClient({...newClient, whatsapp: e.target.value})}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Data Início Contrato</label>
                        <input 
                            required
                            type="date" 
                            className="w-full border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 outline-none focus:border-blue-500 text-slate-600 dark:text-slate-300 dark:bg-slate-900"
                            value={newClient.contractStartDate}
                            onChange={(e) => setNewClient({...newClient, contractStartDate: e.target.value})}
                        />
                    </div>

                    <div className="col-span-1 md:col-span-2">
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Valor Mensal do Contrato (R$)</label>
                        <div className="relative">
                            <span className="absolute left-3 top-2 text-slate-500 dark:text-slate-400">R$</span>
                            <input 
                                required
                                type="number" 
                                className="w-full border border-slate-300 dark:border-slate-600 rounded-lg pl-10 pr-3 py-2 outline-none focus:border-blue-500 dark:bg-slate-900 dark:text-white"
                                placeholder="0.00"
                                value={newClient.contractValue}
                                onChange={(e) => setNewClient({...newClient, contractValue: e.target.value})}
                            />
                        </div>
                    </div>

                    <div className="col-span-1 md:col-span-2 pt-4 border-t border-slate-100 dark:border-slate-700 mt-2">
                        <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 rounded-lg transition-colors">
                            Salvar Cliente
                        </button>
                    </div>
                </form>
            </div>
        </div>
      )}

      {/* Termination Modal */}
      {terminationModal.isOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-50 z-[60] flex items-center justify-center p-4">
              <div className="bg-white dark:bg-slate-800 rounded-xl shadow-xl w-full max-w-md animate-scale-up p-6">
                  <div className="flex flex-col items-center text-center mb-6">
                      <div className="bg-orange-100 dark:bg-orange-900/30 p-3 rounded-full mb-3 text-orange-600 dark:text-orange-400">
                          <AlertTriangle size={32} />
                      </div>
                      <h3 className="text-xl font-bold text-slate-900 dark:text-white">Finalizar Contrato?</h3>
                      <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
                          Selecione o motivo do encerramento para atualizar as métricas de retenção (LTV/Churn).
                      </p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                      <button 
                          onClick={() => confirmTermination('TIME')}
                          className="flex flex-col items-center justify-center p-4 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-all group"
                      >
                          <Clock size={24} className="text-slate-400 group-hover:text-blue-500 mb-2"/>
                          <span className="font-bold text-slate-700 dark:text-slate-300 text-sm group-hover:text-blue-700 dark:group-hover:text-blue-400">Por Tempo</span>
                          <span className="text-[10px] text-slate-400 mt-1">Fim de vigência</span>
                      </button>

                      <button 
                          onClick={() => confirmTermination('RESCISSION')}
                          className="flex flex-col items-center justify-center p-4 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all group"
                      >
                          <Slash size={24} className="text-slate-400 group-hover:text-red-500 mb-2"/>
                          <span className="font-bold text-slate-700 dark:text-slate-300 text-sm group-hover:text-red-700 dark:group-hover:text-red-400">Rescisão</span>
                          <span className="text-[10px] text-slate-400 mt-1">Quebra de contrato</span>
                      </button>
                  </div>

                  <button 
                      onClick={() => setTerminationModal({isOpen: false, clientId: null})}
                      className="w-full mt-6 text-slate-400 text-sm hover:text-slate-600 font-medium"
                  >
                      Cancelar
                  </button>
              </div>
          </div>
      )}
    </div>
  );
};

export default ActiveClients;
