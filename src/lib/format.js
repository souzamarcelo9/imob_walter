const brl0 = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
const brl2 = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

export const money = (v) => (Number.isFinite(v) ? brl0.format(v) : 'Sob consulta');
export const moneyCents = (v) => brl2.format(v || 0);
export const shortMoney = (v) => {
  if (!Number.isFinite(v)) return '—';
  if (v >= 1e6) return `R$ ${(v / 1e6).toLocaleString('pt-BR', { maximumFractionDigits: 2 })} mi`;
  if (v >= 1e4) return `R$ ${Math.round(v / 1e3)} mil`;
  return brl0.format(v);
};
export const isRent = (p) => p.status === 'for_rent' || p.status === 'rented';
export const priceLabel = (p) => (p.price ? money(p.price) + (isRent(p) ? '/mês' : '') : 'Sob consulta');
export const area = (v) => `${Number(v).toLocaleString('pt-BR')} m²`;
export const plural = (n, one, many) => `${Number(n).toLocaleString('pt-BR')} ${n === 1 ? one : many}`;
export const digits = (s = '') => String(s).replace(/\D/g, '');
export const maskPhone = (s = '') => {
  const d = digits(s).slice(0, 11);
  if (d.length < 3) return d;
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  const cut = d.length > 10 ? 7 : 6;
  return `(${d.slice(0, 2)}) ${d.slice(2, cut)}-${d.slice(cut)}`;
};
export const whatsappUrl = (number, text) => {
  const d = digits(number);
  const full = d.length <= 11 ? `55${d}` : d;
  return `https://wa.me/${full}?text=${encodeURIComponent(text)}`;
};
export const normalize = (s = '') => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
// Datas "AAAA-MM-DD" são tratadas como data local (sem voltar um dia por fuso).
export const parseDay = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const toDay = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const longDay = (s) => parseDay(s).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
export const shortDateTime = (ms) => (ms ? new Date(ms).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '—');

export const TYPES = { apartment: 'Apartamento', house: 'Casa', commercial: 'Comercial', land: 'Terreno', farm: 'Sítio ou chácara' };
export const TYPES_PLURAL = { apartment: 'Apartamentos', house: 'Casas', commercial: 'Comerciais', land: 'Terrenos', farm: 'Sítios e chácaras' };
export const STATUS = { for_sale: 'À venda', for_rent: 'Para alugar', sold: 'Vendido', rented: 'Alugado' };
export const AMENITIES = {
  furnished: 'Mobiliado', petFriendly: 'Aceita pets', pool: 'Piscina', balcony: 'Varanda', elevator: 'Elevador',
  security: 'Portaria ou segurança', airConditioning: 'Ar-condicionado', gym: 'Academia', barbecue: 'Churrasqueira', seaView: 'Vista para o mar',
};
export const LEAD_STATUS = { new: 'Novo', contacted: 'Em contato', visit: 'Visita', proposal: 'Proposta', won: 'Fechado', lost: 'Perdido' };
export const LEAD_SOURCE = { property: 'Página do imóvel', contact: 'Contato', owner: 'Quer anunciar', chatbot: 'Assistente', newsletter: 'Novidades por e-mail', simulator: 'Simulador', visit: 'Agendamento' };
export const VISIT_STATUS = { pending: 'Aguardando confirmação', confirmed: 'Confirmada', done: 'Realizada', cancelled: 'Cancelada' };

// Imagens do Unsplash são redimensionadas na origem; as demais seguem como estão.
export const img = (url, w = 800, h) => {
  if (!url?.startsWith('https://images.unsplash.com/')) return url;
  return `${url.split('?')[0]}?auto=format&fit=crop&q=70&w=${w}${h ? `&h=${h}` : ''}`;
};
