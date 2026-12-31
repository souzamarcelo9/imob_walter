// Camada única de acesso a dados. Duas implementações com a mesma forma:
// Firestore (produção) e memória do navegador (modo demonstração).
import {
  collection, doc, getDoc, getDocs, increment, limit as fsLimit, query, serverTimestamp, where as fsWhere, writeBatch,
} from 'firebase/firestore';
import { db, isDemo, ROOT } from '../config/firebase';
import { demoProperties } from '../data/demoProperties';
import { defaultBrand } from '../config/brand';

const NOW = Symbol('now');
const PLUS1 = Symbol('plus1');
export const now = () => NOW;
export const plusOne = () => PLUS1;

// ------------------------------------------------------------------ Firestore
const full = (path) => (path ? `${ROOT}/${path}` : ROOT);
const encode = (d) => Object.fromEntries(Object.entries(d).filter(([, v]) => v !== undefined)
  .map(([k, v]) => [k, v === NOW ? serverTimestamp() : v === PLUS1 ? increment(1) : v]));
// Timestamps viram milissegundos: o resto do app só lida com números.
const decode = (snap) => ({
  ...Object.fromEntries(Object.entries(snap.data({ serverTimestamps: 'estimate' })).map(([k, v]) => [k, v?.toMillis ? v.toMillis() : v])),
  id: snap.id,
});

const firestoreBackend = {
  async list(path, { where = [], limit } = {}) {
    const parts = where.map((w) => fsWhere(...w));
    if (limit) parts.push(fsLimit(limit));
    return (await getDocs(query(collection(db, full(path)), ...parts))).docs.map(decode);
  },
  async get(path) {
    const s = await getDoc(doc(db, full(path)));
    return s.exists() ? decode(s) : null;
  },
  async commit(ops) {
    const b = writeBatch(db);
    for (const o of ops) {
      const ref = doc(db, full(o.path));
      if (o.op === 'delete') b.delete(ref);
      else if (o.op === 'update') b.update(ref, encode(o.data));
      else b.set(ref, encode(o.data), { merge: Boolean(o.merge) });
    }
    await b.commit();
  },
  newId: (path) => doc(collection(db, full(path))).id,
};

// --------------------------------------------------------------- Demonstração
const KEY = 'imob-demo-v1';
const day = 864e5;

function seed() {
  const t = Date.now();
  const store = { '': { ...defaultBrand } };
  demoProperties.forEach((p, i) => { store[`properties/${p.id}`] = { ...p, agentId: 'demo-admin', createdAt: t - i * day * 1.7, updatedAt: t }; store[`metrics/${p.id}`] = { views: ((i * 37) % 140) + 6 }; });
  store['staff/demo-admin'] = { name: 'Administrador de teste', role: 'admin', creci: '' };
  const [a, b, c, d] = [demoProperties[0], demoProperties[16], demoProperties[12], demoProperties[33]];
  const lead = (id, name, status, source, p, ago, message) => { store[`leads/${id}`] = { name, email: `${name.split(' ')[0].toLowerCase()}@exemplo.com`, phone: '(27) 90000-0000', status, source, message, consent: true, propertyId: p?.id || '', propertyTitle: p?.title || '', agentId: '', createdAt: t - ago * day, updatedAt: t - ago * day }; };
  lead('l1', 'Contato Exemplo A', 'new', 'property', a, 0.1, 'Gostaria de visitar no sábado de manhã.');
  lead('l2', 'Contato Exemplo B', 'new', 'chatbot', null, 1.6, 'Procura apartamento para alugar em Jardim Camburi até R$ 2.800.');
  lead('l3', 'Contato Exemplo C', 'contacted', 'property', c, 2, 'Aceita cachorro de porte médio?');
  lead('l4', 'Contato Exemplo D', 'visit', 'visit', b, 4, 'Visita agendada pelo site.');
  lead('l5', 'Contato Exemplo E', 'proposal', 'simulator', d, 9, 'Quer financiar 70%.');
  lead('l6', 'Contato Exemplo F', 'won', 'owner', null, 20, 'Quer anunciar uma casa em Itapuã.');
  return store;
}

const memory = (() => {
  let store;
  try { store = JSON.parse(localStorage.getItem(KEY)); } catch { /* navegação privada */ }
  if (!store) store = isDemo ? seed() : {};
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch { /* sem espaço: segue só em memória */ } };
  const match = (v, op, x) => ({ '==': v === x, in: Array.isArray(x) && x.includes(v), '>=': v >= x, '<=': v <= x })[op];
  return {
    async list(path, { where = [], limit } = {}) {
      const depth = path.split('/').length + 1;
      const out = Object.entries(store)
        .filter(([k, v]) => k.startsWith(`${path}/`) && k.split('/').length === depth && where.every(([f, op, x]) => match(v[f], op, x)))
        .map(([k, v]) => ({ ...v, id: k.split('/').pop() }));
      return structuredClone(limit ? out.slice(0, limit) : out);
    },
    async get(path) { return store[path] ? structuredClone({ ...store[path], id: path.split('/').pop() }) : null; },
    async commit(ops) {
      const next = { ...store };
      for (const o of ops) {
        if (o.op === 'delete') { delete next[o.path]; continue; }
        // Mesma proteção das regras: horário reservado não é sobrescrito.
        if (o.path.startsWith('slots/') && next[o.path]) throw Object.assign(new Error('ocupado'), { code: 'permission-denied' });
        const old = next[o.path] || {};
        const data = Object.fromEntries(Object.entries(o.data).filter(([, v]) => v !== undefined).map(([k, v]) => [k, v === NOW ? Date.now() : v === PLUS1 ? (old[k] || 0) + 1 : v instanceof Date ? v.getTime() : v]));
        next[o.path] = o.op === 'update' || o.merge ? { ...old, ...data } : data;
      }
      store = next; save();
    },
    newId: () => Math.random().toString(36).slice(2, 12) + Date.now().toString(36),
  };
})();

export const backend = isDemo ? memory : firestoreBackend;
export const resetDemo = () => { try { localStorage.removeItem(KEY); } catch { /* nada a limpar */ } window.location.assign('/'); };
