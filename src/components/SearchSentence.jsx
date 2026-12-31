import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Button } from '@mui/material';
import { applyFilters, emptyFilters, paramsFromFilters } from '../lib/search';
import { plural, shortMoney } from '../lib/format';
import { useCatalog } from '../context/CatalogContext';

const SALE = [300000, 500000, 800000, 1200000, 2000000, 4000000];
const RENT = [2000, 2500, 3500, 5000, 8000, 15000];

// Uma lacuna da frase: o texto aparece no tamanho do título e um <select> nativo fica por cima.
function Blank({ label, value, onChange, options }) {
  const current = options.find(([v]) => v === value)?.[1];
  return (
    <Box component="span" sx={{ position: 'relative', display: 'inline-block', color: 'secondary.main', borderBottom: '0.07em solid currentColor', lineHeight: 1.12, whiteSpace: { sm: 'nowrap' }, maxWidth: '100%', '&:hover': { color: 'secondary.dark' }, '&:focus-within': { outline: '3px solid', outlineColor: 'primary.main', outlineOffset: 3 } }}>
      <span aria-hidden="true">{current}</span>
      <Box component="select" aria-label={label} value={value} onChange={(e) => onChange(e.target.value)} sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0, cursor: 'pointer', fontSize: 16 }}>
        {options.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
      </Box>
    </Box>
  );
}

export default function SearchSentence() {
  const { active, neighborhoods, cities, loading } = useCatalog();
  const navigate = useNavigate();
  const [f, setF] = useState({ ...emptyFilters, deal: 'sale' });
  const set = (k) => (v) => setF((x) => ({ ...x, [k]: v, ...(k === 'deal' ? { max: '' } : {}) }));
  const total = useMemo(() => applyFilters(active, f).length, [active, f]);
  const go = (e) => { e.preventDefault(); navigate(`/imoveis?${paramsFromFilters(f)}`); };
  return (
    <Box component="form" onSubmit={go}>
      <Box component="h1" sx={{ typography: 'h1', fontSize: 'clamp(1.95rem, 1.1rem + 2.1vw, 2.85rem) !important', m: 0, textWrap: 'wrap', lineHeight: '1.28 !important' }}>
        Quero{' '}
        <Blank label="Comprar ou alugar" value={f.deal} onChange={set('deal')} options={[['sale', 'comprar'], ['rent', 'alugar']]} />{' '}
        <Blank label="Tipo de imóvel" value={f.type} onChange={set('type')} options={[['', 'um imóvel'], ['apartment', 'um apartamento'], ['house', 'uma casa'], ['commercial', 'um ponto comercial'], ['land', 'um terreno'], ['farm', 'uma chácara']]} />{' '}
        em{' '}
        <Blank label="Bairro ou cidade" value={f.place} onChange={set('place')} options={[['', 'qualquer bairro'], ...cities.map((c) => [c, c]), ...neighborhoods.map((n) => [n, n])]} />{' '}
        <Blank label="Preço máximo" value={f.max} onChange={set('max')} options={[['', 'por qualquer valor'], ...(f.deal === 'rent' ? RENT : SALE).map((v) => [String(v), `até ${shortMoney(v)}`])]} />
      </Box>
      <Button type="submit" variant="contained" size="large" sx={{ mt: 3 }}>
        {loading ? 'Ver imóveis' : total ? `Ver ${plural(total, 'imóvel', 'imóveis')}` : 'Nenhum assim agora, ver parecidos'}
      </Button>
    </Box>
  );
}
