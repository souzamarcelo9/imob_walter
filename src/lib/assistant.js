import { applyFilters, describeFilters, emptyFilters, parseQuery } from './search';
import { money, normalize, plural } from './format';

// Assistente por regras: roda no navegador, sem custo por mensagem e sem guardar conversa.
export const START = ['Quero comprar', 'Quero alugar', 'Simular financiamento', 'Anunciar meu imóvel', 'Falar com um corretor'];

export function summary(f) {
  const bits = [describeFilters({ ...emptyFilters, ...f })];
  if (f.beds) bits.push(`${f.beds}+ ${f.beds === '1' ? 'quarto' : 'quartos'}`);
  if (f.parking) bits.push(`${f.parking}+ ${f.parking === '1' ? 'vaga' : 'vagas'}`);
  if (f.min) bits.push(`a partir de ${money(Number(f.min))}`);
  if (f.max) bits.push(`até ${money(Number(f.max))}`);
  return bits.join(', ');
}

export function reply(text, ctx, { active, places }) {
  const t = normalize(text);
  if (/\b(recomecar|limpar|zerar|outra busca|nova busca)\b/.test(t)) return { ctx: {}, text: 'Certo, comecei uma busca nova. O que você procura?', chips: START };
  if (/\b(corretor|atendente|humano|pessoa|whatsapp|telefone|ligar|contato)\b/.test(t)) return { ctx, text: 'Deixe seu nome e telefone que um corretor chama você.', form: true };
  if (/\b(anunciar|avaliar|avaliacao)\b/.test(t) || /\b(vender|alugar)\s+(o\s+|a\s+)?(meu|minha)\b/.test(t)) return { ctx, text: 'Para anunciar ou avaliar um imóvel seu, preencha os dados básicos nesta página.', link: ['/anunciar', 'Anunciar meu imóvel'] };
  if (/\b(financiamento|simular|simulacao|simulador|parcelas?|entrada|fgts)\b/.test(t)) return { ctx, text: 'No simulador você muda entrada, prazo e taxa e vê a parcela na hora.', link: ['/financiamento', 'Abrir simulador'] };

  const found = parseQuery(text, places);
  if (!Object.keys(found).length) {
    if (/\b(visita|visitar|agendar|conhecer)\b/.test(t)) return { ctx, text: 'Abra o imóvel que interessa e toque em "Agendar visita". Se ainda não escolheu, diga o bairro e o valor que eu mostro opções.', chips: START.slice(0, 2) };
    if (/\b(oi|ola|bom dia|boa tarde|boa noite|obrigad[oa]|valeu)\b/.test(t)) return { ctx, text: /obrigad|valeu/.test(t) ? 'Por nada. Se quiser, continuo procurando.' : 'Olá! Diga o que procura, por exemplo: "apartamento de 2 quartos na Praia da Costa até 600 mil".', chips: START };
    return { ctx, text: 'Não entendi. Tente dizer o tipo de imóvel, o bairro e o valor, ou fale com um corretor.', chips: ['Quero comprar', 'Quero alugar', 'Falar com um corretor'] };
  }

  const next = { ...ctx, ...found };
  if (found.max && !found.min && Number(next.min) > Number(found.max)) delete next.min;
  const f = { ...emptyFilters, ...next, sort: 'price_asc' };
  const results = applyFilters(active, f);
  if (results.length) {
    const missing = !next.deal ? ['Comprar', 'Alugar'] : !next.place ? places.slice(0, 3) : !next.beds && !['land', 'commercial'].includes(next.type) ? ['2 quartos', '3 quartos'] : [];
    return { ctx: next, results: results.slice(0, 3), total: results.length, text: `${summary(next)}: encontrei ${plural(results.length, 'opção', 'opções')}.`, chips: [...missing, 'Falar com um corretor'] };
  }
  // Sem resultado: solta uma exigência por vez e explica qual foi.
  for (const [drop, say] of [[['max', 'min'], 'fora dessa faixa de preço'], [['amenities'], 'sem todas as comodidades pedidas'], [['beds', 'parking'], 'com outro número de quartos ou vagas'], [['place'], 'em outros bairros'], [['type', 'place'], 'de outros tipos']]) {
    if (!drop.some((k) => next[k]?.length)) continue;
    const loose = { ...f }; drop.forEach((k) => { loose[k] = emptyFilters[k]; });
    const alt = applyFilters(active, loose);
    if (alt.length) return { ctx: next, results: alt.slice(0, 3), total: 0, text: `${summary(next)}: nada disponível agora. O mais próximo, ${say}:`, chips: ['Falar com um corretor', 'Nova busca'] };
  }
  return { ctx: next, text: `${summary(next)}: nada disponível agora. Um corretor pode procurar para você fora do site.`, form: true };
}
