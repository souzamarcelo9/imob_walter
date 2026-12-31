// Roda a tabela de casos no emulador oficial: npm run test:regras (precisa de Java 21+).
import fs from 'node:fs';
import { initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { collection, deleteDoc, doc, getDoc, getDocs, limit, query, serverTimestamp, setDoc, where, writeBatch } from 'firebase/firestore';
import { base, casos, NOW } from './casos.mjs';

const env = await initializeTestEnvironment({ projectId: 'demo-regras', firestore: { rules: fs.readFileSync('firestore.rules', 'utf8') } });
const fix = (d) => Object.fromEntries(Object.entries(d).map(([k, v]) => [k, v === NOW ? serverTimestamp() : v]));
let falhas = 0;

for (const c of casos) {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (ctx) => {
    for (const [p, d] of Object.entries(base)) await setDoc(doc(ctx.firestore(), p), fix(d));
  });
  const db = (c.who ? env.authenticatedContext(c.who) : env.unauthenticatedContext()).firestore();
  let ok = true;
  try {
    const [o] = c.ops;
    if (o.op === 'get') await getDoc(doc(db, o.path));
    else if (o.op === 'list') await getDocs(query(collection(db, o.path.split('/').slice(0, -1).join('/')), limit(5)));
    else if (c.ops.length === 1 && o.op === 'delete') await deleteDoc(doc(db, o.path));
    else {
      const b = writeBatch(db);
      for (const x of c.ops) {
        if (x.op === 'delete') b.delete(doc(db, x.path));
        else if (x.op === 'update') b.update(doc(db, x.path), fix(x.data));
        else b.set(doc(db, x.path), fix(x.data));
      }
      await b.commit();
    }
  } catch (e) {
    if (e.code !== 'permission-denied') console.error('erro inesperado em', c.nome, e.code || e);
    ok = false;
  }
  if (ok !== c.ok) { falhas++; console.log('FALHOU:', c.nome, '| esperado', c.ok ? 'permitir' : 'negar'); }
}

// A consulta real da vitrine: só publicados.
const pub = env.unauthenticatedContext().firestore();
await getDocs(query(collection(pub, 'imobiliaria/leal/properties'), where('published', '==', true)))
  .catch((e) => { falhas++; console.log('FALHOU: vitrine pública', e.code); });

console.log(`${casos.length + 1} casos, ${falhas} falhas`);
await env.cleanup();
process.exit(falhas ? 1 : 0);
