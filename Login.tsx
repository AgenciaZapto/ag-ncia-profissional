
import React, { useState } from 'react';
import { auth, googleProvider } from '../services/firebaseConfig';
import { signInWithPopup, signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { LayoutDashboard, Lock, Mail, ArrowRight, UserPlus, LogIn, AlertCircle } from 'lucide-react';

interface LoginProps {
  onLogin: () => void; // Callback visual apenas, o App.tsx gerencia o estado real via onAuthStateChanged
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [mode, setMode] = useState<'LOGIN' | 'REGISTER'>('LOGIN');
  const [formData, setFormData] = useState({ email: '', password: '', confirmPassword: '' });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleGoogleLogin = async () => {
    setError(null);
    setLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
      // O App.tsx vai detectar a mudança de usuário automaticamente
    } catch (err: any) {
      setError("Erro ao conectar com Google. Verifique o console.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (mode === 'REGISTER') {
        if (formData.password !== formData.confirmPassword) {
          throw new Error("As senhas não conferem.");
        }
        await createUserWithEmailAndPassword(auth, formData.email, formData.password);
      } else {
        await signInWithEmailAndPassword(auth, formData.email, formData.password);
      }
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/wrong-password') setError("Senha incorreta.");
      else if (err.code === 'auth/user-not-found') setError("Usuário não encontrado.");
      else if (err.code === 'auth/email-already-in-use') setError("Email já cadastrado.");
      else if (err.code === 'auth/weak-password') setError("A senha deve ter pelo menos 6 caracteres.");
      else setError(err.message || "Ocorreu um erro.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col justify-center items-center p-4 font-sans">
      <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md animate-fade-in">
        <div className="bg-blue-600 w-16 h-16 rounded-xl flex items-center justify-center mx-auto mb-6 shadow-lg shadow-blue-200">
           <LayoutDashboard className="text-white" size={32} />
        </div>
        
        <h1 className="text-2xl font-bold text-slate-900 mb-1 text-center">AgênciaPRO</h1>
        <p className="text-slate-500 mb-8 text-center text-sm">Sistema Cloud Integrado</p>
        
        <button 
          onClick={handleGoogleLogin}
          disabled={loading}
          className="w-full bg-white border border-slate-300 text-slate-700 font-bold py-3 px-4 rounded-lg flex items-center justify-center gap-2 hover:bg-slate-50 transition-colors mb-4 relative"
        >
           <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" className="w-5 h-5" alt="Google" />
           Entrar com Google
        </button>

        <div className="flex items-center gap-4 mb-4">
            <div className="h-px bg-slate-200 flex-1"></div>
            <span className="text-xs text-slate-400 font-bold uppercase">ou com email</span>
            <div className="h-px bg-slate-200 flex-1"></div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
                <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg text-sm flex items-center gap-2">
                    <AlertCircle size={16} />
                    {error}
                </div>
            )}

            <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Email</label>
                <div className="relative">
                    <Mail className="absolute left-3 top-3 text-slate-400" size={18} />
                    <input 
                        type="email" 
                        required
                        value={formData.email}
                        onChange={(e) => setFormData({...formData, email: e.target.value})}
                        className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-slate-700"
                        placeholder="admin@agencia.com"
                    />
                </div>
            </div>

            <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Senha</label>
                <div className="relative">
                    <Lock className="absolute left-3 top-3 text-slate-400" size={18} />
                    <input 
                        type="password" 
                        required
                        value={formData.password}
                        onChange={(e) => setFormData({...formData, password: e.target.value})}
                        className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-slate-700"
                        placeholder="••••••••"
                    />
                </div>
            </div>

            {mode === 'REGISTER' && (
                <div className="animate-fade-in">
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Confirmar Senha</label>
                    <div className="relative">
                        <Lock className="absolute left-3 top-3 text-slate-400" size={18} />
                        <input 
                            type="password" 
                            required
                            value={formData.confirmPassword}
                            onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})}
                            className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-slate-700"
                            placeholder="••••••••"
                        />
                    </div>
                </div>
            )}

            <button 
                type="submit"
                disabled={loading}
                className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-3 px-4 rounded-lg flex items-center justify-center gap-2 transition-transform active:scale-95 shadow-lg mt-6 disabled:opacity-50"
            >
                {loading ? 'Processando...' : (mode === 'LOGIN' ? 'Acessar Painel' : 'Criar Conta')}
                {!loading && <ArrowRight size={18} />}
            </button>
        </form>

        <div className="mt-6 pt-6 border-t border-slate-100 text-center">
            {mode === 'LOGIN' ? (
                <p className="text-sm text-slate-500">
                    Primeiro acesso?{' '}
                    <button onClick={() => {setMode('REGISTER'); setError(null)}} className="text-blue-600 font-bold hover:underline inline-flex items-center gap-1">
                        Cadastre-se <UserPlus size={14} />
                    </button>
                </p>
            ) : (
                <p className="text-sm text-slate-500">
                    Já possui conta?{' '}
                    <button onClick={() => {setMode('LOGIN'); setError(null)}} className="text-blue-600 font-bold hover:underline inline-flex items-center gap-1">
                        Voltar para Login <LogIn size={14} />
                    </button>
                </p>
            )}
        </div>
      </div>
    </div>
  );
};

export default Login;
