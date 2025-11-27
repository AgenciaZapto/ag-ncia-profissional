
import React, { useState } from 'react';
import { FinancialConfig, AdSpendItem, CostItem } from '../types';
import { Save, Trash2, Plus, DollarSign, Tag, Megaphone } from 'lucide-react';
import { generateId } from '../services/mockData';

interface SettingsProps {
  financials: FinancialConfig;
  setFinancials: (config: FinancialConfig) => void;
}

const Settings: React.FC<SettingsProps> = ({ financials, setFinancials }) => {
  
  // States for new entries
  const [newAd, setNewAd] = useState<{ platform: string, value: string }>({ platform: 'Facebook', value: '' });
  const [newFixed, setNewFixed] = useState<{ description: string, value: string }>({ description: '', value: '' });
  const [newVariable, setNewVariable] = useState<{ description: string, value: string }>({ description: '', value: '' });

  // --- Handlers for Ad Spend ---
  const addAdSpend = () => {
    if (!newAd.value) return;
    const newItem: AdSpendItem = {
      id: generateId(),
      platform: newAd.platform as any,
      value: parseFloat(newAd.value)
    };
    setFinancials({ ...financials, adSpends: [...financials.adSpends, newItem] });
    setNewAd({ ...newAd, value: '' });
  };

  const removeAdSpend = (id: string) => {
    setFinancials({ ...financials, adSpends: financials.adSpends.filter(item => item.id !== id) });
  };

  // --- Handlers for Fixed Costs ---
  const addFixedCost = () => {
    if (!newFixed.description || !newFixed.value) return;
    const newItem: CostItem = {
      id: generateId(),
      description: newFixed.description,
      value: parseFloat(newFixed.value)
    };
    setFinancials({ ...financials, fixedCosts: [...financials.fixedCosts, newItem] });
    setNewFixed({ description: '', value: '' });
  };

  const removeFixedCost = (id: string) => {
    setFinancials({ ...financials, fixedCosts: financials.fixedCosts.filter(item => item.id !== id) });
  };

  // --- Handlers for Variable Costs ---
  const addVariableCost = () => {
    if (!newVariable.description || !newVariable.value) return;
    const newItem: CostItem = {
      id: generateId(),
      description: newVariable.description,
      value: parseFloat(newVariable.value)
    };
    setFinancials({ ...financials, variableCosts: [...financials.variableCosts, newItem] });
    setNewVariable({ description: '', value: '' });
  };

  const removeVariableCost = (id: string) => {
    setFinancials({ ...financials, variableCosts: financials.variableCosts.filter(item => item.id !== id) });
  };

  const formatCurrency = (val: number) => 
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

  return (
    <div className="p-4 md:p-6 max-w-4xl mx-auto animate-fade-in pb-20">
      <header className="mb-6 md:mb-8 text-center md:text-left">
        <h1 className="text-2xl font-bold text-slate-900">Setor Financeiro</h1>
        <p className="text-slate-500 text-sm">Detalhamento de despesas para cálculo preciso do lucro.</p>
      </header>

      <div className="space-y-6 md:space-y-8">
        
        {/* --- SECTION 1: ADS --- */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="bg-slate-50 p-4 border-b border-slate-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-2">
            <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
                <Megaphone size={20} className="text-blue-600"/> Investimento em Mídia (Ads)
            </h3>
            <span className="text-sm font-bold text-slate-600">
               Total: {formatCurrency(financials.adSpends.reduce((acc, item) => acc + item.value, 0))}
            </span>
          </div>
          
          <div className="p-4 md:p-6">
            <div className="space-y-3 mb-6">
                {financials.adSpends.map(item => (
                    <div key={item.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100">
                        <div className="flex items-center gap-3">
                            <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${
                                item.platform === 'Facebook' ? 'bg-blue-100 text-blue-700' :
                                item.platform === 'Google' ? 'bg-green-100 text-green-700' :
                                item.platform === 'TikTok' ? 'bg-black text-white' :
                                'bg-slate-200 text-slate-700'
                            }`}>
                                {item.platform}
                            </span>
                        </div>
                        <div className="flex items-center gap-4">
                            <span className="font-mono text-slate-700 font-medium text-sm md:text-base">{formatCurrency(item.value)}</span>
                            <button onClick={() => removeAdSpend(item.id)} className="text-red-400 hover:text-red-600 transition-colors">
                                <Trash2 size={18} />
                            </button>
                        </div>
                    </div>
                ))}
                {financials.adSpends.length === 0 && <p className="text-sm text-slate-400 text-center py-2">Nenhum investimento registrado.</p>}
            </div>

            <div className="flex flex-col md:flex-row gap-2 items-end bg-slate-50 p-4 rounded-lg border border-dashed border-slate-300">
                <div className="w-full md:flex-1">
                    <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Canal</label>
                    <select 
                        value={newAd.platform}
                        onChange={(e) => setNewAd({...newAd, platform: e.target.value})}
                        className="w-full border border-slate-300 rounded px-3 py-2 text-sm outline-none focus:border-blue-500"
                    >
                        <option value="Facebook">Facebook / Instagram</option>
                        <option value="Google">Google / Youtube</option>
                        <option value="TikTok">TikTok Ads</option>
                        <option value="LinkedIn">LinkedIn Ads</option>
                        <option value="Outro">Outro</option>
                    </select>
                </div>
                <div className="w-full md:w-32">
                    <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Valor</label>
                    <input 
                        type="number" 
                        value={newAd.value}
                        onChange={(e) => setNewAd({...newAd, value: e.target.value})}
                        placeholder="0.00"
                        className="w-full border border-slate-300 rounded px-3 py-2 text-sm outline-none focus:border-blue-500"
                    />
                </div>
                <button 
                    onClick={addAdSpend}
                    className="w-full md:w-[38px] bg-blue-600 text-white p-2 rounded hover:bg-blue-700 transition-colors h-[38px] flex items-center justify-center"
                >
                    <Plus size={20} />
                </button>
            </div>
          </div>
        </div>

        {/* --- SECTION 2: FIXED COSTS --- */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="bg-slate-50 p-4 border-b border-slate-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-2">
            <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
                <DollarSign size={20} className="text-slate-600"/> Custos Fixos (Recorrentes)
            </h3>
            <span className="text-sm font-bold text-slate-600">
               Total: {formatCurrency(financials.fixedCosts.reduce((acc, item) => acc + item.value, 0))}
            </span>
          </div>
          
          <div className="p-4 md:p-6">
            <div className="space-y-3 mb-6">
                {financials.fixedCosts.map(item => (
                    <div key={item.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100">
                        <span className="text-sm text-slate-700 font-medium">{item.description}</span>
                        <div className="flex items-center gap-4">
                            <span className="font-mono text-slate-700 font-medium text-sm md:text-base">{formatCurrency(item.value)}</span>
                            <button onClick={() => removeFixedCost(item.id)} className="text-red-400 hover:text-red-600 transition-colors">
                                <Trash2 size={18} />
                            </button>
                        </div>
                    </div>
                ))}
                {financials.fixedCosts.length === 0 && <p className="text-sm text-slate-400 text-center py-2">Nenhum custo fixo registrado.</p>}
            </div>

            <div className="flex flex-col md:flex-row gap-2 items-end bg-slate-50 p-4 rounded-lg border border-dashed border-slate-300">
                <div className="w-full md:flex-1">
                    <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Descrição da Despesa</label>
                    <input 
                        type="text"
                        value={newFixed.description}
                        onChange={(e) => setNewFixed({...newFixed, description: e.target.value})}
                        placeholder="Ex: Aluguel, Internet..."
                        className="w-full border border-slate-300 rounded px-3 py-2 text-sm outline-none focus:border-slate-500"
                    />
                </div>
                <div className="w-full md:w-32">
                    <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Valor</label>
                    <input 
                        type="number" 
                        value={newFixed.value}
                        onChange={(e) => setNewFixed({...newFixed, value: e.target.value})}
                        placeholder="0.00"
                        className="w-full border border-slate-300 rounded px-3 py-2 text-sm outline-none focus:border-slate-500"
                    />
                </div>
                <button 
                    onClick={addFixedCost}
                    className="w-full md:w-[38px] bg-slate-700 text-white p-2 rounded hover:bg-slate-800 transition-colors h-[38px] flex items-center justify-center"
                >
                    <Plus size={20} />
                </button>
            </div>
          </div>
        </div>

        {/* --- SECTION 3: VARIABLE COSTS --- */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="bg-slate-50 p-4 border-b border-slate-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-2">
            <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
                <Tag size={20} className="text-orange-600"/> Custos Variáveis
            </h3>
            <span className="text-sm font-bold text-slate-600">
               Total: {formatCurrency(financials.variableCosts.reduce((acc, item) => acc + item.value, 0))}
            </span>
          </div>
          
          <div className="p-4 md:p-6">
            <div className="space-y-3 mb-6">
                {financials.variableCosts.map(item => (
                    <div key={item.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100">
                         <span className="text-sm text-slate-700 font-medium">{item.description}</span>
                        <div className="flex items-center gap-4">
                            <span className="font-mono text-slate-700 font-medium text-sm md:text-base">{formatCurrency(item.value)}</span>
                            <button onClick={() => removeVariableCost(item.id)} className="text-red-400 hover:text-red-600 transition-colors">
                                <Trash2 size={18} />
                            </button>
                        </div>
                    </div>
                ))}
                {financials.variableCosts.length === 0 && <p className="text-sm text-slate-400 text-center py-2">Nenhum custo variável registrado.</p>}
            </div>

            <div className="flex flex-col md:flex-row gap-2 items-end bg-slate-50 p-4 rounded-lg border border-dashed border-slate-300">
                <div className="w-full md:flex-1">
                    <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Descrição do Destino</label>
                    <input 
                        type="text"
                        value={newVariable.description}
                        onChange={(e) => setNewVariable({...newVariable, description: e.target.value})}
                        placeholder="Ex: Impostos NF 123, Comissão João..."
                        className="w-full border border-slate-300 rounded px-3 py-2 text-sm outline-none focus:border-orange-500"
                    />
                </div>
                <div className="w-full md:w-32">
                    <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Valor</label>
                    <input 
                        type="number" 
                        value={newVariable.value}
                        onChange={(e) => setNewVariable({...newVariable, value: e.target.value})}
                        placeholder="0.00"
                        className="w-full border border-slate-300 rounded px-3 py-2 text-sm outline-none focus:border-orange-500"
                    />
                </div>
                <button 
                    onClick={addVariableCost}
                    className="w-full md:w-[38px] bg-orange-500 text-white p-2 rounded hover:bg-orange-600 transition-colors h-[38px] flex items-center justify-center"
                >
                    <Plus size={20} />
                </button>
            </div>
            <p className="text-xs text-slate-400 mt-3">* Insira aqui os valores absolutos de comissões e impostos pagos no mês.</p>
          </div>
        </div>

         <div className="bg-slate-100 p-4 rounded-lg flex items-center justify-center gap-2 text-slate-500">
            <Save size={16} />
            <span className="text-sm">Alterações salvas automaticamente no cálculo de Lucro Líquido.</span>
        </div>

      </div>
    </div>
  );
};

export default Settings;
