
import React from 'react';
import { IntegrationsConfig } from '../types';
import { Link as LinkIcon, Workflow, Globe, Save } from 'lucide-react';

interface IntegrationsProps {
  integrations: IntegrationsConfig;
  setIntegrations: (config: IntegrationsConfig) => void;
}

const Integrations: React.FC<IntegrationsProps> = ({ integrations, setIntegrations }) => {
  
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setIntegrations({
      ...integrations,
      [name]: value
    });
  };

  return (
    <div className="p-6 max-w-2xl mx-auto animate-fade-in">
      <header className="mb-8 text-center md:text-left">
        <h1 className="text-2xl font-bold text-slate-900">Integrações</h1>
        <p className="text-slate-500">Conecte o AgênciaPRO a ferramentas externas.</p>
      </header>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 space-y-8">
        
        {/* Webhook Section */}
        <div>
             <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
                <Workflow size={20} className="text-purple-600"/> Webhooks e Automação
            </h3>
            
            <div className="bg-purple-50 p-4 rounded-lg border border-purple-100 mb-6">
                <div className="flex items-start gap-3">
                    <Globe className="text-purple-600 mt-1" size={20} />
                    <div>
                        <p className="text-sm text-purple-800 font-medium">Como funciona?</p>
                        <p className="text-xs text-purple-600 mt-1 leading-relaxed">
                            Sempre que uma venda for marcada como <b>Fechada (Won)</b> no Pipeline, o sistema enviará automaticamente um JSON com os dados do cliente para a URL abaixo.
                            Isso permite disparar processos em ferramentas como <b>n8n, Make, Zapier</b> ou <b>ActiveCampaign</b> (ex: emitir NF, enviar email de boas-vindas).
                        </p>
                    </div>
                </div>
            </div>

            <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Webhook URL (POST)</label>
                <div className="flex items-center gap-2">
                    <div className="relative flex-1">
                        <span className="absolute left-3 top-2.5 text-slate-400">
                            <LinkIcon size={16} />
                        </span>
                        <input 
                            type="text" 
                            name="webhookUrl"
                            value={integrations.webhookUrl || ''}
                            onChange={handleChange}
                            className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all font-mono text-sm text-slate-600"
                            placeholder="https://webhook.site/..."
                        />
                    </div>
                </div>
                <p className="text-xs text-slate-400 mt-2">Certifique-se que o endpoint aceita requisições POST.</p>
            </div>
        </div>

        <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 flex items-start gap-3 mt-4">
            <div className="bg-slate-200 p-1 rounded-full mt-0.5">
                <Save size={16} className="text-slate-600"/>
            </div>
            <div>
                <p className="text-sm text-slate-800 font-medium">Salvamento Automático</p>
                <p className="text-xs text-slate-600">A URL é salva automaticamente ao digitar.</p>
            </div>
        </div>

      </div>
    </div>
  );
};

export default Integrations;
