import { describe, expect, it } from 'vitest';
import { simulate } from '../src/lib/finance';
import { applyFilters, emptyFilters, filtersFromParams, paramsFromFilters, parseQuery } from '../src/lib/search';
import { img, maskPhone, parseDay, toDay, whatsappUrl } from '../src/lib/format';
import { demoProperties } from '../src/data/demoProperties';

const places = ['Praia da Costa', 'Itapuã', 'Jardim Camburi', 'Vila Velha', 'Vitória'];

describe('leitura de frases', () => {
  it.each([
    ['apto de 3 quartos na Praia da Costa até 900 mil', { type: 'apartment', beds: '3', place: 'Praia da Costa', max: '900000' }],
    ['quero alugar uma casa em Itapua por 3.500', { deal: 'rent', type: 'house', place: 'Itapuã', max: '3500' }],
    ['comprar apartamento até 1,2 milhão com piscina', { deal: 'sale', type: 'apartment', max: '1200000', amenities: ['pool'] }],
    ['entre 300 e 500 mil em Jardim Camburi', { min: '300000', max: '500000', place: 'Jardim Camburi' }],
    ['terreno a partir de R$ 200.000', { type: 'land', min: '200000' }],
    ['casa dois quartos aceita cachorro', { type: 'house', beds: '2', amenities: ['petFriendly'] }],
    ['casa por 2 milhões', { type: 'house', max: '2000000' }],
    ['apartamento frente mar 800k', { type: 'apartment', max: '800000', amenities: ['seaView'] }],
    ['sala comercial para alugar', { type: 'commercial', deal: 'rent' }],
    ['bom dia', {}],
  ])('%s', (text, expected) => expect(parseQuery(text, places)).toEqual(expected));
});

describe('financiamento', () => {
  it('SAC: primeira parcela, última e total batem com a soma mês a mês', () => {
    const r = simulate({ price: 500000, down: 100000, years: 30, annualRate: 12, system: 'SAC' });
    const i = 1.12 ** (1 / 12) - 1; let saldo = 400000; let soma = 0; let primeira; let ultima;
    for (let k = 0; k < 360; k++) { const p = 400000 / 360 + saldo * i; if (!k) primeira = p; ultima = p; soma += p; saldo -= 400000 / 360; }
    expect(r.first).toBeCloseTo(primeira, 4); expect(r.last).toBeCloseTo(ultima, 4); expect(r.total).toBeCloseTo(soma, 2);
  });
  it('Price: saldo zera na última parcela', () => {
    const r = simulate({ price: 300000, down: 60000, years: 20, annualRate: 11, system: 'PRICE' });
    const i = 1.11 ** (1 / 12) - 1; let saldo = 240000;
    for (let k = 0; k < 240; k++) saldo = saldo * (1 + i) - r.first;
    expect(saldo).toBeCloseTo(0, 2);
  });
});

describe('filtros', () => {
  it('vão e voltam pelo endereço da página', () => {
    const f = { ...emptyFilters, deal: 'rent', place: 'Praia da Costa', amenities: ['pool', 'gym'], max: '4000' };
    expect(filtersFromParams(paramsFromFilters(f))).toEqual(f);
  });
  it('aceitam links do site antigo', () => {
    expect(filtersFromParams(new URLSearchParams('searchType=locacao&propertyType=casa'))).toMatchObject({ deal: 'rent', type: 'house' });
  });
  it('vendidos não aparecem na busca', () => expect(applyFilters([{ status: 'sold', price: 1 }], emptyFilters)).toEqual([]));
});

describe('formatação', () => {
  it('telefone', () => { expect(maskPhone('27999998888')).toBe('(27) 99999-8888'); expect(maskPhone('2733334444')).toBe('(27) 3333-4444'); });
  it('whatsapp ganha o código do país', () => expect(whatsappUrl('(27) 99999-8888', 'oi')).toBe('https://wa.me/5527999998888?text=oi'));
  it('data não muda por fuso', () => expect(toDay(parseDay('2027-03-01'))).toBe('2027-03-01'));
  it('só reescreve imagens do Unsplash', () => expect(img('https://x.com/a.jpg', 300)).toBe('https://x.com/a.jpg'));
});

describe('imóveis de demonstração', () => {
  it('são dezenas, com capa única e dados coerentes', () => {
    expect(demoProperties.length).toBeGreaterThanOrEqual(36);
    expect(new Set(demoProperties.map((p) => p.images[0])).size).toBe(demoProperties.length);
    expect(new Set(demoProperties.map((p) => p.id)).size).toBe(demoProperties.length);
    for (const p of demoProperties) {
      expect(p.images.length, p.title).toBeGreaterThanOrEqual(3);
      expect(new Set(p.images).size, p.title).toBe(p.images.length);
      expect(p.lat).toBeGreaterThan(-20.8); expect(p.lat).toBeLessThan(-20.0);
      expect(p.lng).toBeGreaterThan(-40.7); expect(p.lng).toBeLessThan(-40.1);
      expect(p.suites || 0).toBeLessThanOrEqual(p.bedrooms || 0);
      expect(p.price).toBeGreaterThan(0);
      expect(p.demo).toBe(true);
    }
  });
});
