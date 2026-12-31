import { describe, expect, it } from 'vitest';
import { reply } from '../src/lib/assistant';
import { demoProperties } from '../src/data/demoProperties';

const catalog = { active: demoProperties, places: [...new Set(demoProperties.flatMap((p) => [p.neighborhood, p.city]))] };
const talk = (...msgs) => { let ctx = {}; let r; msgs.forEach((m) => { r = reply(m, ctx, catalog); ctx = r.ctx; }); return r; };

describe('assistente', () => {
  it('soma os critérios ao longo da conversa', () => {
    const r = talk('Quero alugar', 'apartamento em Vitória', 'até 3 mil', '2 quartos');
    expect(r.ctx).toMatchObject({ deal: 'rent', type: 'apartment', place: 'Vitória', max: '3000', beds: '2' });
    expect(r.total).toBeGreaterThan(0);
    r.results.forEach((p) => { expect(p.status).toBe('for_rent'); expect(p.price).toBeLessThanOrEqual(3000); expect(p.bedrooms).toBeGreaterThanOrEqual(2); });
  });
  it('sem resultado, mostra o mais próximo e diz o que mudou', () => {
    const r = talk('casa na Ilha do Boi até 500 mil');
    expect(r.total).toBe(0); expect(r.results.length).toBeGreaterThan(0); expect(r.text).toContain('fora dessa faixa de preço');
  });
  it.each([['quero falar com um corretor', 'form'], ['simular financiamento', 'link'], ['quero vender meu apartamento', 'link'], ['Anunciar meu imóvel', 'link']])('%s', (m, k) => expect(talk(m)[k]).toBeTruthy());
  it('recomeça a busca', () => expect(talk('casa em Itapuã', 'Nova busca').ctx).toEqual({}));
  it('não inventa resposta', () => expect(talk('qual a capital da França').text).toContain('Não entendi'));
});
