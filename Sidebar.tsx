
import React from 'react';
import { LayoutDashboard, Users, Briefcase, Settings, DollarSign, Workflow, Building2, X, Calendar, Kanban as KanbanIcon } from 'lucide-react';

interface SidebarProps {
  currentView: string;
  setCurrentView: (view: string) => void;
  isOpen?: boolean;
  onClose?: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, setCurrentView, isOpen = false, onClose }) => {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard BI', icon: <LayoutDashboard size={20} /> },
    { id: 'pipeline', label: 'Setor Estratégico', icon: <Briefcase size={20} /> },
    { id: 'kanban', label: 'Kanban', icon: <KanbanIcon size={20} /> },
    { id: 'calendar', label: 'Agendamentos', icon: <Calendar size={20} /> },
    { id: 'active-clients', label: 'Clientes Ativos', icon: <Building2 size={20} /> },
    { id: 'channels', label: 'Setor Comercial', icon: <Users size={20} /> },
    { id: 'settings', label: 'Setor Financeiro', icon: <Settings size={20} /> },
    { id: 'integrations', label: 'Integrações', icon: <Workflow size={20} /> },
  ];

  return (
    <>
      <aside className={`
        fixed inset-y-0 left-0 z-40 w-64 bg-slate-900 text-white transform transition-transform duration-300 ease-in-out
        md:relative md:translate-x-0 md:block
        ${isOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'}
      `}>
        <div className="p-6 flex items-center justify-between md:justify-start border-b border-slate-800">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 p-2 rounded-lg">
              <DollarSign size={24} className="text-white" />
            </div>
            <span className="text-xl font-bold tracking-tight">AgênciaPRO</span>
          </div>
          {/* Close button for mobile */}
          <button onClick={onClose} className="md:hidden text-slate-400 hover:text-white">
            <X size={24} />
          </button>
        </div>

        <nav className="flex-1 mt-6 px-4 space-y-2 overflow-y-auto max-h-[calc(100vh-180px)]">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setCurrentView(item.id)}
              className={`w-full flex items-center justify-start p-3 rounded-lg transition-colors duration-200 ${
                currentView === item.id
                  ? 'bg-blue-600 text-white shadow-lg'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <span className="mr-3">{item.icon}</span>
              <span className="font-medium">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-800 text-xs text-slate-500 absolute bottom-0 w-full bg-slate-900">
          <p>Versão 1.0 (MVP)</p>
          <p>Agência Híbrida</p>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
