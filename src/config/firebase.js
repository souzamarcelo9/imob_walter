import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const env = import.meta.env;

const firebaseConfig = {
  apiKey: env.REACT_APP_FIREBASE_API_KEY,
  authDomain: env.REACT_APP_FIREBASE_AUTH_DOMAIN,
  projectId: env.REACT_APP_FIREBASE_PROJECT_ID,
  storageBucket: env.REACT_APP_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID,
  appId: env.REACT_APP_FIREBASE_APP_ID,
};

// Sem configuração do Firebase o site roda em modo demonstração (dados no navegador).
export const isDemo = !firebaseConfig.apiKey;
export const IMOB_ID = env.REACT_APP_IMOB_ID || 'leal-imoveis';
// Todos os dados deste app vivem abaixo deste documento.
export const ROOT = `imobiliaria/${IMOB_ID}`;

export const app = isDemo ? null : initializeApp(firebaseConfig);
export const auth = isDemo ? null : getAuth(app);
export const db = isDemo ? null : getFirestore(app);
if (auth) auth.languageCode = 'pt-BR';
