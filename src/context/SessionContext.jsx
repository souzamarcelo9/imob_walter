import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  createUserWithEmailAndPassword, GoogleAuthProvider, onAuthStateChanged, sendEmailVerification, sendPasswordResetEmail,
  signInWithEmailAndPassword, signInWithPopup, signOut, updateProfile,
} from 'firebase/auth';
import { auth, isDemo } from '../config/firebase';
import { getClient, getStaff, saveClient } from '../services/data';

const Ctx = createContext(null);
export const useSession = () => useContext(Ctx);

const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* navegação privada */ } };

const MESSAGES = {
  'auth/invalid-credential': 'E-mail ou senha não conferem.',
  'auth/user-not-found': 'E-mail ou senha não conferem.',
  'auth/wrong-password': 'E-mail ou senha não conferem.',
  'auth/email-already-in-use': 'Este e-mail já tem cadastro. Entre com a senha ou redefina-a.',
  'auth/weak-password': 'Use uma senha com pelo menos 6 caracteres.',
  'auth/password-does-not-meet-requirements': 'A senha não atende aos requisitos de segurança. Use uma senha mais longa, com letras e números.',
  'auth/invalid-email': 'Confira o e-mail digitado.',
  'auth/too-many-requests': 'Muitas tentativas seguidas. Aguarde alguns minutos ou redefina a senha.',
  'auth/network-request-failed': 'Sem conexão com a internet. Tente de novo.',
  'auth/popup-blocked': 'O navegador bloqueou a janela do Google. Libere pop-ups para este site.',
  'auth/unauthorized-domain': 'Este domínio ainda não foi autorizado no Firebase Authentication.',
  'auth/operation-not-allowed': 'Esta forma de entrada não está ativada no Firebase Authentication.',
};
export const authMessage = (e) => MESSAGES[e?.code] || 'Não foi possível concluir. Tente de novo em instantes.';

export function SessionProvider({ children }) {
  const [user, setUser] = useState(null);
  const [staff, setStaff] = useState(null);
  const [client, setClient] = useState(null);
  const [ready, setReady] = useState(false);
  const [favorites, setFavorites] = useState(() => read('imob-favoritos', []));
  const [compare, setCompare] = useState(() => read('imob-comparar', []));

  const open = useCallback(async (u) => {
    if (!u) { setUser(null); setStaff(null); setClient(null); setReady(true); return; }
    setReady(false);
    const [s, c] = await Promise.all([getStaff(u.uid).catch(() => null), getClient(u.uid).catch(() => null)]);
    // Favoritos marcados antes do login são somados aos da conta.
    const local = read('imob-favoritos', []);
    const merged = [...new Set([...(c?.favorites || []), ...local])].slice(0, 200);
    setFavorites(merged); write('imob-favoritos', merged);
    if (merged.length !== (c?.favorites || []).length) saveClient(u.uid, { favorites: merged }).catch(() => {});
    setStaff(s); setClient({ savedSearches: [], ...c }); setUser(u); setReady(true);
  }, []);

  useEffect(() => {
    if (isDemo) { open(read('imob-demo-user', null)); return undefined; }
    return onAuthStateChanged(auth, (u) => open(u && { uid: u.uid, email: u.email, name: u.displayName || '' }));
  }, [open]);

  const value = useMemo(() => {
    const demoLogin = (u) => { write('imob-demo-user', u); return open(u); };
    const patchClient = async (data) => { setClient((c) => ({ ...c, ...data })); if (user) await saveClient(user.uid, data); };
    return {
      user, staff, client, ready, favorites, compare,
      isStaff: Boolean(staff), isAdmin: staff?.role === 'admin',
      async login(email, password) {
        if (isDemo) return demoLogin({ uid: 'demo-cliente', email, name: email.split('@')[0] });
        return signInWithEmailAndPassword(auth, email, password);
      },
      loginDemoAdmin: () => demoLogin({ uid: 'demo-admin', email: 'admin@exemplo.com', name: 'Administrador de teste' }),
      async signup({ name, email, phone, password }) {
        if (isDemo) { await saveClient('demo-cliente', { name, email, phone }); return demoLogin({ uid: 'demo-cliente', email, name }); }
        const { user: u } = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(u, { displayName: name });
        await saveClient(u.uid, { name, email, phone });
        sendEmailVerification(u).catch(() => {});
        return open({ uid: u.uid, email, name });
      },
      google: () => (isDemo ? demoLogin({ uid: 'demo-cliente', email: 'cliente@exemplo.com', name: 'Cliente de teste' }) : signInWithPopup(auth, new GoogleAuthProvider())),
      reset: (email) => (isDemo ? Promise.resolve() : sendPasswordResetEmail(auth, email)),
      async logout() {
        // Em computador compartilhado, os favoritos da conta não ficam para trás.
        setFavorites([]); write('imob-favoritos', []);
        if (isDemo) { write('imob-demo-user', null); return open(null); }
        return signOut(auth);
      },
      patchClient,
      toggleFavorite(id) {
        const next = favorites.includes(id) ? favorites.filter((x) => x !== id) : [...favorites, id].slice(-200);
        setFavorites(next); write('imob-favoritos', next);
        if (user) saveClient(user.uid, { favorites: next }).catch(() => {});
        return next.includes(id);
      },
      toggleCompare(id) {
        const next = compare.includes(id) ? compare.filter((x) => x !== id) : [...compare, id].slice(-3);
        setCompare(next); write('imob-comparar', next);
      },
      saveSearch(search) {
        return patchClient({ savedSearches: [search, ...(client?.savedSearches || []).filter((x) => x.query !== search.query)].slice(0, 20) });
      },
      removeSearch(query) {
        return patchClient({ savedSearches: (client?.savedSearches || []).filter((x) => x.query !== query) });
      },
    };
  }, [user, staff, client, ready, favorites, compare, open]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
