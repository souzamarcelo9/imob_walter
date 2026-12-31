import { normalize, TYPES } from './format';

export const emptyFilters = {
  deal: '', type: '', place: '', min: '', max: '', beds: '', baths: '', parking: '', area: '', amenities: [], sort: 'recent',
};

// ---------- filtros <-> endereço da página ----------
export function filtersFromParams(params) {
  const f = { ...emptyFilters };
  for (const k of ['deal', 'type', 'place', 'min', 'max', 'beds', 'baths', 'parking', 'area', 'sort']) if (params.get(k)) f[k] = params.get(k);
  f.amenities = (params.get('com') || '').split(',').filter(Boolean);
  // Links antigos do site: ?searchType=venda&propertyType=casa&neighborhood=...
  const oldType = { apartamento: 'apartment', casa: 'house', comercial: 'commercial', terreno: 'land', cobertura: 'apartment' };
  if (params.get('searchType')) f.deal = params.get('searchType') === 'locacao' ? 'rent' : 'sale';
  if (params.get('propertyType')) f.type = oldType[params.get('propertyType')] || '';
  if (params.get('neighborhood') || params.get('location')) f.place = params.get('neighborhood') || params.get('location');
  return f;
}
export function paramsFromFilters(f) {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(f)) {
    if (k === 'amenities') { if (v.length) p.set('com', v.join(',')); } else if (v && !(k === 'sort' && v === 'recent')) p.set(k, v);
  }
  return p;
}

// ---------- filtro e ordenação ----------
export function applyFilters(list, f) {
  const place = normalize(f.place);
  const n = (v) => Number(v) || 0;
  const out = list.filter((p) => {
    if (p.status === 'sold' || p.status === 'rented') return false;
    if (f.deal === 'sale' && p.status !== 'for_sale') return false;
    if (f.deal === 'rent' && p.status !== 'for_rent') return false;
    if (f.type && p.type !== f.type) return false;
    if (place && !normalize(`${p.neighborhood} ${p.city} ${p.title}`).includes(place)) return false;
    if (f.min && p.price < n(f.min)) return false;
    if (f.max && p.price > n(f.max)) return false;
    if (f.beds && (p.bedrooms || 0) < n(f.beds)) return false;
    if (f.baths && (p.bathrooms || 0) < n(f.baths)) return false;
    if (f.parking && (p.parkingSpots || 0) < n(f.parking)) return false;
    if (f.area && (p.area || 0) < n(f.area)) return false;
    return (f.amenities || []).every((a) => p[a]);
  });
  const by = {
    recent: (a, b) => (b.createdAt || 0) - (a.createdAt || 0),
    price_asc: (a, b) => a.price - b.price,
    price_desc: (a, b) => b.price - a.price,
    area_desc: (a, b) => (b.area || 0) - (a.area || 0),
  };
  return out.sort(by[f.sort] || by.recent);
}

export function describeFilters(f) {
  const t = { apartment: 'Apartamentos', house: 'Casas', commercial: 'Imóveis comerciais', land: 'Terrenos', farm: 'Sítios e chácaras' }[f.type] || 'Imóveis';
  const deal = { sale: ' à venda', rent: ' para alugar' }[f.deal] || '';
  return `${t}${deal}${f.place ? ` em ${f.place}` : ''}`;
}

export function similar(list, p, n = 3) {
  return list
    .filter((x) => x.id !== p.id && x.status === p.status)
    .map((x) => ({ x, d: Math.abs(x.price - p.price) / (p.price || 1) + (x.type === p.type ? 0 : 1) + (x.neighborhood === p.neighborhood ? 0 : 0.3) + (x.city === p.city ? 0 : 0.3) }))
    .sort((a, b) => a.d - b.d).slice(0, n).map((o) => o.x);
}

// ---------- leitura de frases ("apto de 3 quartos na Praia da Costa até 900 mil") ----------
const TYPE_WORDS = [
  ['apartment', /\b(apartamentos?|aptos?|aps?|cobertura|flat|kitnet|studio|loft)\b/],
  ['farm', /\b(sitios?|chacaras?|fazendas?)\b/],
  ['commercial', /\b(comercial|comerciais|sala|loja|galpao|escritorio|ponto)\b/],
  ['land', /\b(terrenos?|lotes?)\b/],
  ['house', /\b(casas?|sobrado|duplex)\b/],
];
const AMENITY_WORDS = [
  ['petFriendly', /\b(pets?|cachorro|gato)\b/], ['pool', /\bpiscina\b/], ['balcony', /\b(varanda|sacada)\b/], ['furnished', /\bmobiliad[oa]s?\b/],
  ['elevator', /\belevador\b/], ['barbecue', /\bchurrasqueira\b/], ['gym', /\bacademia\b/], ['seaView', /\b(vista (para o|pro|do|ao) mar|frente (para o |pro |ao )?mar)\b/],
];
const NUM = { um: 1, uma: 1, dois: 2, duas: 2, tres: 3, quatro: 4, cinco: 5 };
const VALUE = String.raw`(?:r\$\s*)?(\d[\d.,]*)\s*(milhoes|milhao|mi\b|mil\b|k\b)?`;

function toValue(num, unit) {
  const u = unit || '';
  let v = /^\d{1,3}(\.\d{3})+(,\d+)?$/.test(num) ? Number(num.replace(/\./g, '').replace(',', '.')) : Number(num.replace(',', '.').replace(/\.$/, ''));
  if (/^mi(lh|\b)/.test(u) && u !== 'mil') v *= 1e6; else if (u === 'mil' || u === 'k') v *= 1e3;
  return Math.round(v);
}

export function parseQuery(text, places = []) {
  const t = ` ${normalize(text)} `;
  const f = {};
  if (/\b(alugar|aluguel|alugo|aluga|locacao|locar)\b/.test(t)) f.deal = 'rent';
  else if (/\b(comprar|compra|compro|venda|financiar|adquirir)\b/.test(t)) f.deal = 'sale';
  for (const [k, re] of TYPE_WORDS) if (re.test(t)) { f.type = k; break; }
  const beds = t.match(/\b(\d|um|dois|tres|quatro|cinco)\s*(?:ou mais\s*)?(?:quartos?|qtos?|dorm\w*|suites?)\b/);
  if (beds) f.beds = String(NUM[beds[1]] || beds[1]);
  const park = t.match(/\b(\d|uma|duas|tres)\s*(?:vagas?|garagens?)\b/);
  if (park) f.parking = String(NUM[park[1]] || park[1]);
  const between = t.match(new RegExp(`entre\\s+${VALUE}\\s+e\\s+${VALUE}`));
  if (between) {
    f.min = String(toValue(between[1], between[2] || between[4]));
    f.max = String(toValue(between[3], between[4]));
  } else {
    const min = t.match(new RegExp(`(?:a partir de|acima de|mais de|minimo(?: de)?)\\s+${VALUE}(?!\\s*(?:quartos?|vagas?|m2|metros))`));
    const max = t.match(new RegExp(`(?:ate|abaixo de|menos de|no maximo|maximo(?: de)?|por)\\s+${VALUE}(?!\\s*(?:quartos?|vagas?|m2|metros))`))
      || (!min && t.match(new RegExp(`(?:r\\$\\s*)(\\d[\\d.,]*)\\s*(milhoes|milhao|mi\\b|mil\\b|k\\b)?`)))
      || (!min && t.match(/(\d[\d.,]*)\s*(milhoes|milhao|mil|k)\b/));
    if (min) f.min = String(toValue(min[1], min[2]));
    if (max && toValue(max[1], max[2]) >= 300) f.max = String(toValue(max[1], max[2]));
  }
  const am = AMENITY_WORDS.filter(([, re]) => re.test(t)).map(([k]) => k);
  if (am.length) f.amenities = am;
  const place = [...places].sort((a, b) => b.length - a.length).find((p) => t.includes(` ${normalize(p)}`));
  if (place) f.place = place;
  return f;
}

export const typeName = (t) => TYPES[t] || 'Imóvel';
