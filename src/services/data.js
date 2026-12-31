import { backend, now, plusOne } from './backend';
import { demoProperties } from '../data/demoProperties';
import { AMENITIES } from '../lib/format';

const byNewest = (a, b) => (b.createdAt || 0) - (a.createdAt || 0);

// ------------------------------------------------------------------- imobiliária
export const loadBrand = () => backend.get('');
export async function saveBrand(data) {
  const { id: _id, ...clean } = data;
  await backend.commit([{ op: 'set', path: '', data: { ...clean, annualRate: Number(clean.annualRate) || 0, updatedAt: now() } }]);
}

// ------------------------------------------------------------------------ imóveis
export const listPublished = async () => (await backend.list('properties', { where: [['published', '==', true]] })).sort(byNewest);
export const listAllProperties = async () => (await backend.list('properties')).sort(byNewest);
export async function getProperty(id) {
  // Rascunho e imóvel inexistente respondem igual para o visitante.
  try { return await backend.get(`properties/${id}`); } catch (e) { if (e.code === 'permission-denied') return null; throw e; }
}
export const getPrivate = (id) => backend.get(`properties/${id}/private/data`);
export const newPropertyId = () => backend.newId('properties');

export async function saveProperty({ id, form, owner, isNew, previous }) {
  const num = (v) => Number(String(v ?? '').replace(',', '.')) || 0;
  const price = num(form.price);
  const data = {
    title: form.title.trim(), description: form.description.trim(), code: form.code?.trim() || '',
    type: form.type, status: form.status, price, condominiumFee: num(form.condominiumFee), iptu: num(form.iptu),
    neighborhood: form.neighborhood.trim(), city: form.city.trim(), state: form.state.trim(),
    area: num(form.area), bedrooms: num(form.bedrooms), suites: num(form.suites), bathrooms: num(form.bathrooms), parkingSpots: num(form.parkingSpots),
    yearBuilt: num(form.yearBuilt), lat: form.lat === '' ? null : num(form.lat), lng: form.lng === '' ? null : num(form.lng),
    images: form.images, video: form.video?.trim() || '', virtualTour: form.virtualTour?.trim() || '',
    featured: Boolean(form.featured), published: Boolean(form.published), demo: Boolean(form.demo),
    agentId: form.agentId, agentName: form.agentName || '', agentCreci: form.agentCreci || '',
    // Guarda o preço anterior só quando ele cai: é o que acende o selo "Baixou o preço".
    previousPrice: previous && price < previous.price ? previous.price : previous?.price === price ? previous.previousPrice || 0 : 0,
    ...Object.fromEntries(Object.keys(AMENITIES).map((k) => [k, Boolean(form[k])])),
    createdAt: isNew ? now() : undefined,
    updatedAt: now(),
  };
  await backend.commit([
    { op: isNew ? 'set' : 'update', path: `properties/${id}`, data },
    { op: 'set', path: `properties/${id}/private/data`, data: owner },
  ]);
}
export const patchProperty = (id, data) => backend.commit([{ op: 'update', path: `properties/${id}`, data: { ...data, updatedAt: now() } }]);
export const deleteProperty = (id) => backend.commit([
  { op: 'delete', path: `properties/${id}/private/data` }, { op: 'delete', path: `metrics/${id}` }, { op: 'delete', path: `properties/${id}` },
]);

export async function importDemoProperties(user, onProgress) {
  const t = Date.now();
  for (let i = 0; i < demoProperties.length; i += 6) {
    await backend.commit(demoProperties.slice(i, i + 6).map(({ id, ...p }, k) => ({
      op: 'set', path: `properties/${id}`, data: { ...p, agentId: user.uid, agentName: '', agentCreci: '', createdAt: new Date(t - (i + k) * 6e4), updatedAt: now() },
    })));
    onProgress?.(Math.min(i + 6, demoProperties.length), demoProperties.length);
  }
}
export async function removeDemoProperties(onProgress) {
  const list = await backend.list('properties', { where: [['demo', '==', true]] });
  for (let i = 0; i < list.length; i += 1) { await deleteProperty(list[i].id); onProgress?.(i + 1, list.length); }
  return list.length;
}

// -------------------------------------------------------------------- visualizações
export async function countView(id) {
  const k = `visto-${id}`;
  try { if (sessionStorage.getItem(k)) return; sessionStorage.setItem(k, '1'); } catch { /* segue sem deduplicar */ }
  backend.commit([{ op: 'set', merge: true, path: `metrics/${id}`, data: { views: plusOne() } }]).catch(() => {});
}
export const listMetrics = () => backend.list('metrics');

// -------------------------------------------------------------------------- leads
const cut = (s, n) => String(s || '').trim().slice(0, n);
export function leadData({ name, email, phone, message, source, property, interest }) {
  return {
    name: cut(name, 120) || 'Sem nome', email: cut(email, 160), phone: cut(phone, 25), message: cut(message, 2000), source,
    propertyId: property?.id || '', propertyTitle: cut(property?.title, 160), agentId: property?.agentId || '', interest: cut(interest, 500),
    consent: true, status: 'new', createdAt: now(), updatedAt: now(),
  };
}
export const createLead = (input) => backend.commit([{ op: 'set', path: `leads/${backend.newId('leads')}`, data: leadData(input) }]);
export const listLeads = async () => (await backend.list('leads')).sort(byNewest);
export const updateLead = (id, data) => backend.commit([{ op: 'update', path: `leads/${id}`, data: { ...data, updatedAt: now() } }]);
export const deleteLead = (id) => backend.commit([{ op: 'delete', path: `leads/${id}` }]);

// ------------------------------------------------------------------------- visitas
export const VISIT_TIMES = ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00', '17:00'];
export const busySlots = async (propertyId) => new Set((await backend.list('slots', { where: [['propertyId', '==', propertyId]] })).map((s) => `${s.date}_${s.time}`));

export async function createVisit({ property, user, form }) {
  const id = backend.newId('visits');
  const slotId = `${property.id}_${form.date}_${form.time}`;
  const contact = { name: cut(form.name, 120), email: cut(form.email, 160), phone: cut(form.phone, 25), message: cut(form.message, 2000) };
  await backend.commit([
    { op: 'set', path: `visits/${id}`, data: {
      ...contact, propertyId: property.id, propertyTitle: cut(property.title, 160), agentId: property.agentId || '', uid: user?.uid || '',
      date: form.date, time: form.time, slotId, mode: form.mode, consent: true, status: 'pending', createdAt: now(), updatedAt: now(),
    } },
    { op: 'set', path: `slots/${slotId}`, data: { propertyId: property.id, date: form.date, time: form.time, visitId: id } },
    { op: 'set', path: `leads/${backend.newId('leads')}`, data: leadData({ ...contact, source: 'visit', property, interest: `Visita ${form.mode === 'video' ? 'por vídeo' : 'presencial'} em ${form.date} às ${form.time}` }) },
  ]);
}
const byDate = (a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`);
export const listVisits = async () => (await backend.list('visits')).sort(byDate);
export const listMyVisits = async (uid) => (await backend.list('visits', { where: [['uid', '==', uid]] })).sort(byDate);
export const setVisitStatus = (visit, status) => backend.commit([
  { op: 'update', path: `visits/${visit.id}`, data: { status, updatedAt: now() } },
  ...(status === 'cancelled' ? [{ op: 'delete', path: `slots/${visit.slotId}` }] : []),
]);

// ------------------------------------------------------------- equipe e conta do cliente
export const getStaff = (uid) => backend.get(`staff/${uid}`);
export const listStaff = () => backend.list('staff');
export const saveStaff = (uid, data) => backend.commit([{ op: 'set', path: `staff/${uid}`, data }]);
export const removeStaff = (uid) => backend.commit([{ op: 'delete', path: `staff/${uid}` }]);
export const getClient = (uid) => backend.get(`clients/${uid}`);
export const saveClient = (uid, data) => backend.commit([{ op: 'set', merge: true, path: `clients/${uid}`, data: { ...data, updatedAt: now() } }]);
