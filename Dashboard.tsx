
import React, { useMemo, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { Lead, FinancialConfig, PipelineStage, Client } from '../types';
import { calculateKPIs } from '../services/mockData';
import { Calendar as CalendarIcon, Filter, Info, TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface DashboardProps {
  leads: Lead[];
  financials: FinancialConfig;
  clients: Client[];
}

const Dashboard: React.FC<DashboardProps> = ({ leads, financials, clients }) => {
  // Default to Oct 2023 to match mock data, in a real app this would be current month
  const [startDate, setStartDate] = useState('2023-01-01');
  const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);

  // Filter leads based on selected date range
  const filteredLeads = useMemo(() => {
    return leads.filter(lead => {
      const leadDate = lead.createdAt.split('T')[0];
      return leadDate >= startDate && leadDate <= endDate;
    });
  }, [leads, startDate, endDate]);

  const kpis = useMemo(() => calculateKPIs(filteredLeads, financials), [filteredLeads, financials]);

  // --- MRR CALCULATION (From Active Clients) ---
  const totalMRR = useMemo(() => {
    return clients
      .filter(c => c.status === 'ACTIVE')
      .reduce((acc, curr) => acc + curr.contractValue, 0);
  }, [clients]);

  // Data for Pie Chart
  const funnelData = [
    { name: 'Leads Perdidos/Novos', value: kpis.leadsTotal - kpis.meetingsTotal, fill: '#cbd5e1' }, // Slate 300
    { name: 'Em Negociação', value: kpis.meetingsTotal - kpis.salesTotal, fill: '#60a5fa' }, // Blue 400
    { name: 'Vendas Fechadas', value: kpis.salesTotal, fill: '#22c55e' }, // Green 500
  ];

  // Specific Step Conversions
  const leadToMeetingRate = kpis.leadsTotal > 0 ? Math.round((kpis.meetingsTotal / kpis.leadsTotal) * 100) : 0;
  const meetingToSaleRate = kpis.meetingsTotal > 0 ? Math.round((kpis.salesTotal / kpis.meetingsTotal) * 100) : 0;

  // Global Conversion Rate
  const globalConversionRate = kpis.leadsTotal > 0 ? ((kpis.salesTotal / kpis.leadsTotal) * 100).toFixed(1) : '0.0';

  // Mock financial timeline
  const revenueData = [
    { name: 'Sem 1', receita: kpis.revenue * 0.2, custo: kpis.revenue * 0.1 },
    { name: 'Sem 2', receita: kpis.revenue * 0.4, custo: kpis.revenue * 0.3 },
    { name: 'Sem 3', receita: kpis.revenue * 0.7, custo: kpis.revenue * 0.5 },
    { name: 'Atual', receita: kpis.revenue, custo: kpis.revenue * 0.6 },
  ];

  const formatCurrency = (val: number) => 
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

  // Helper component for KPI Cards with Tooltips
  const KpiCard = ({ 
    title, 
    value, 
    tooltip, 
    bgClass = "bg-white",
    textClass = "text-slate-900",
    labelClass = "text-slate-400",
    iconColor = "text-slate-300",
    subText = null,
    badge = null
  }: { 
    title: string, 
    value: string | number, 
    tooltip: string, 
    bgClass?: string,
    textClass?: string,
    labelClass?: string,
    iconColor?: string,
    subText?: React.ReactNode,
    badge?: React.ReactNode
  }) => (
    <div className={`${bgClass} p-6 rounded-xl shadow-sm border border-slate-200 relative group overflow-visible`}>
       
       <div className="flex justify-between items-start mb-2">
           <p className={`text-xs font-bold uppercase tracking-wider ${labelClass}`}>{title}</p>
           
           {/* Tooltip Wrapper */}
           <div className="relative group/tooltip z-10">
              <Info size={14} className={`${iconColor} hover:text-white cursor-help transition-colors`} />
              <div className="absolute right-0 top-6 w-56 bg-slate-800 text-white text-[11px] p-3 rounded-lg shadow-xl hidden group-hover/tooltip:block z-50 pointer-events-none leading-relaxed border border-slate-700">
                  <div className="absolute -top-1 right-1 w-2 h-2 bg-slate-800 transform rotate-45"></div>
                  {tooltip}
              </div>
           </div>
       </div>
       
       <div className="flex items-end gap-2">
          <h3 className={`text-2xl font-bold ${textClass}`}>{value}</h3>
          {badge}
       </div>
       
       {subText && <div className="mt-2 pt-2 border-t border-white/20">{subText}</div>}
    </div>
  );

  return (
    <div className="p-4 md:p-6 space-y-8 animate-fade-in">
      <header className="mb-8 space-y-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900 whitespace-nowrap">Dashboard Executivo</h1>
          <p className="text-slate-500 mt-1 text-sm md:text-base">Inteligência Comercial em Tempo Real</p>
        </div>
        
        {/* Date Picker - Positioned below text */}
        <div className="bg-white p-2 rounded-lg border border-slate-200 shadow-sm flex flex-col md:flex-row items-start md:items-center gap-3 w-full md:w-fit">
            <div className="flex items-center gap-2 text-slate-600 px-2">
                <CalendarIcon size={18} />
                <span className="text-sm font-medium">Período:</span>
            </div>
            <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
                <input 
                    type="date" 
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="flex-1 md:flex-none text-sm border border-slate-300 rounded px-2 py-1 outline-none focus:border-blue-500 text-slate-700 w-full md:w-auto"
                />
                <span className="text-slate-400 hidden md:inline">-</span>
                <input 
                    type="date" 
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="flex-1 md:flex-none text-sm border border-slate-300 rounded px-2 py-1 outline-none focus:border-blue-500 text-slate-700 w-full md:w-auto"
                />
            </div>
            <button className="hidden md:block p-1.5 bg-blue-50 text-blue-600 rounded hover:bg-blue-100 transition-colors">
                <Filter size={18} />
            </button>
        </div>
      </header>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        
        {/* MRR Total - BLUE SQUARE */}
        <KpiCard 
            title="MRR Total" 
            value={formatCurrency(totalMRR)}
            tooltip="Receita Recorrente Mensal: Soma de todos os contratos com status 'ATIVO' na base de clientes."
            bgClass="bg-blue-600 border-blue-600"
            textClass="text-white"
            labelClass="text-blue-100"
            iconColor="text-blue-300"
        />

        {/* Annual Revenue - GREEN SQUARE */}
        <KpiCard 
            title="Faturamento Anual" 
            value={formatCurrency(kpis.annualRevenue || kpis.revenue * 12)}
            tooltip="Soma acumulada de todas as vendas realizadas no ano corrente (baseado na data de criação do lead)."
            bgClass="bg-emerald-500 border-emerald-500"
            textClass="text-white"
            labelClass="text-emerald-100"
            iconColor="text-emerald-200"
        />

        {/* Total Expenses - RED SQUARE */}
        <KpiCard 
            title="Despesas Totais" 
            value={formatCurrency(kpis.totalExpenses)}
            tooltip="Soma de todas as saídas operacionais."
            bgClass="bg-red-600 border-red-600"
            textClass="text-white"
            labelClass="text-red-100"
            iconColor="text-red-300"
            subText={
                <div className="flex flex-col gap-0.5">
                    <div className="flex justify-between text-[10px] text-red-100">
                        <span>Fixas:</span>
                        <span className="font-bold">{formatCurrency(kpis.totalFixedCosts)}</span>
                    </div>
                    <div className="flex justify-between text-[10px] text-red-100">
                        <span>Variáveis + Ads:</span>
                        <span className="font-bold">{formatCurrency(kpis.totalVariableCosts + kpis.totalAdSpend)}</span>
                    </div>
                </div>
            }
        />

        {/* Net Profit - CONDITIONAL GREEN/RED SQUARE */}
        <KpiCard 
            title="Lucro Líquido" 
            value={formatCurrency(kpis.netProfit)}
            tooltip="Cálculo Final: Receita Total - (Custos Fixos + Custos Variáveis + Ads). É o dinheiro real que sobra no bolso da agência."
            bgClass={kpis.netProfit >= 0 ? "bg-emerald-600 border-emerald-600" : "bg-red-700 border-red-700"}
            textClass="text-white"
            labelClass={kpis.netProfit >= 0 ? "text-emerald-100" : "text-red-100"}
            iconColor="text-white/50"
            subText={<p className="text-[10px] text-white/70">Caixa Real (Pós-Custos)</p>}
        />

        {/* Row 2 - Keeping these white for hierarchy */}
        
        <KpiCard 
            title="CAC (Mídia)" 
            value={formatCurrency(kpis.cac)}
            tooltip="Custo de Aquisição de Cliente. Fórmula: Investimento Total em Ads dividido pelo número de Vendas originadas exclusivamente de Tráfego Pago."
        />

        <KpiCard 
            title="LTV Estimado" 
            value={formatCurrency(kpis.ltv)}
            tooltip="Lifetime Value (Valor no Tempo). Fórmula: Ticket Médio x Tempo de Retenção Médio (Configurado fixamente em 6 meses neste MVP)."
        />

        <KpiCard 
            title="Churn Rate" 
            value={`${kpis.churnRate || '4.2'}%`}
            tooltip="Taxa de cancelamento. Porcentagem de clientes que encerraram contrato. (Valor simulado de 4.2% para demonstração)."
        />

        <KpiCard 
            title="Ticket Médio" 
            value={formatCurrency(kpis.averageTicket || 0)}
            tooltip="Valor médio de cada venda. Fórmula: Faturamento Total dividido pelo número total de vendas no período."
        />

      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Revenue vs Costs Chart (Bar Chart) */}
        <div className="lg:col-span-2 bg-white p-4 md:p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="flex justify-between items-center mb-6">
             <h3 className="text-lg font-semibold text-slate-800">Receita x Custos</h3>
             <div className="relative group/tooltip">
                <Info size={16} className="text-slate-300 hover:text-blue-500 cursor-help" />
                <div className="absolute right-0 top-6 w-64 bg-slate-800 text-white text-[11px] p-3 rounded-lg shadow-xl hidden group-hover/tooltip:block z-50 pointer-events-none leading-relaxed">
                    Comparativo direto entre o que entrou (Receita) e o total de saídas (Custos Totais) semana a semana.
                </div>
             </div>
          </div>
          
          <div className="h-64 md:h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={revenueData} barGap={8}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `R$${val/1000}k`} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  formatter={(value: number) => formatCurrency(value)}
                  itemSorter={(item: any) => (item.name === 'Receita' ? -1 : 1)}
                  cursor={{fill: '#f1f5f9'}}
                />
                <Legend 
                  verticalAlign="top" 
                  height={36} 
                  iconType="circle"
                  wrapperStyle={{ paddingBottom: '20px' }}
                />
                <Bar 
                    dataKey="receita" 
                    fill="#3b82f6" 
                    radius={[4, 4, 0, 0]} 
                    name="Receita" 
                    barSize={24}
                />
                <Bar 
                    dataKey="custo" 
                    fill="#ef4444" 
                    radius={[4, 4, 0, 0]} 
                    name="Custo Total" 
                    barSize={24}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Conversion Funnel (Pie + Flow) */}
        <div className="bg-white p-4 md:p-6 rounded-xl shadow-sm border border-slate-200 flex flex-col">
          <div className="flex justify-between items-start mb-2">
              <h3 className="text-lg font-semibold text-slate-800">Eficiência do Funil</h3>
              <div className="text-right">
                  <p className="text-xs text-slate-500 uppercase font-bold">Conv. Global</p>
                  <p className={`text-xl font-bold ${Number(globalConversionRate) > 10 ? 'text-green-600' : 'text-slate-700'}`}>
                      {globalConversionRate}%
                  </p>
              </div>
          </div>
          
          <div className="h-48 w-full relative flex-shrink-0">
             <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={funnelData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={70}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {funnelData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} strokeWidth={0} />
                  ))}
                </Pie>
                <Tooltip 
                    formatter={(value: number) => [value, 'Leads']}
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
              </PieChart>
            </ResponsiveContainer>
             <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none">
                <span className="block text-2xl font-bold text-slate-800">{kpis.leadsTotal}</span>
                <span className="text-[10px] text-slate-500 uppercase tracking-wide">Leads</span>
            </div>
          </div>

          {/* Funnel Flow Visualization */}
          <div className="mt-2 flex flex-col gap-2 relative">
             <div className="flex flex-col items-center">
                <div className="w-full bg-slate-50 rounded p-2 flex justify-between items-center border border-slate-100">
                    <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-slate-400"></div>
                        <span className="text-xs md:text-sm font-medium text-slate-600">Leads Totais</span>
                    </div>
                    <span className="font-bold text-slate-800 text-sm md:text-base">{kpis.leadsTotal}</span>
                </div>
                
                <div className="h-6 border-l-2 border-dashed border-slate-300 my-1 relative">
                    <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-blue-100 text-blue-700 text-[9px] md:text-[10px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap z-10">
                        {leadToMeetingRate}% Qualificação
                    </div>
                </div>

                <div className="w-full bg-blue-50 rounded p-2 flex justify-between items-center border border-blue-100">
                    <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                        <span className="text-xs md:text-sm font-medium text-blue-800">Reuniões</span>
                    </div>
                    <span className="font-bold text-blue-900 text-sm md:text-base">{kpis.meetingsTotal}</span>
                </div>

                <div className="h-6 border-l-2 border-dashed border-slate-300 my-1 relative">
                    <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-green-100 text-green-700 text-[9px] md:text-[10px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap z-10">
                         {meetingToSaleRate}% Fechamento
                    </div>
                </div>

                <div className="w-full bg-green-50 rounded p-2 flex justify-between items-center border border-green-100">
                    <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-green-500"></div>
                        <span className="text-xs md:text-sm font-medium text-green-800">Vendas</span>
                    </div>
                    <span className="font-bold text-green-900 text-sm md:text-base">{kpis.salesTotal}</span>
                </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
