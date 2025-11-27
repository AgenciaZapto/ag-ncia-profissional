
import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';

// Configuração Conectada ao Projeto: Agencia Atalho
const firebaseConfig = {
  apiKey: "AIzaSyDa6bJKXiOlW__tUW1Wwmm47qsLKlHHk0M",
  authDomain: "agencia-atalho.firebaseapp.com",
  projectId: "agencia-atalho",
  storageBucket: "agencia-atalho.firebasestorage.app",
  messagingSenderId: "1096792650864",
  appId: "1:1096792650864:web:e3bfeefcbf463dff6070b5"
};

// Inicialização dos serviços
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
