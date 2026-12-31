import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { Link as RouterLink, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Alert, Box, Button, Chip, Drawer, FormControlLabel, Checkbox, IconButton, InputAdornment, MenuItem, Pagination, Skeleton, TextField, ToggleButton, ToggleButtonGroup, Typography, useMediaQuery,
} from '@mui/material';
import Search from '@mui/icons-material/Search';
import Tune from '@mui/icons-material/Tune';
import MapOutlined from '@mui/icons-material/MapOutlined';
import Close from '@mui/icons-material/Close';
import BookmarkBorder from '@mui/icons-material/BookmarkBorder';
import { Seo } from '../components/Page';
import PropertyTile from '../components/PropertyTile';
import { useCatalog } from '../context/CatalogContext';
import { useSession } from '../context/SessionContext';
import { useNotice } from '../context/NoticeContext';
import { applyFilters, describeFilters, emptyFilters, filtersFromParams, paramsFromFilters, parseQuery } from '../lib/search';
import { AMENITIES, money, plural, TYPES } from '../lib/format';

const MapView = lazy(() => import('../components/MapView'));
const PER_PAGE = 12;

const Steps = ({ label, value, onChange, values }) => (
  <Box>
    <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.75 }}>{label}</Typography>
    <ToggleButtonGroup exclusive size="small" fullWidth value={value} onChange={(_, v) => onChange(v || '')} aria-label={label}>
      <ToggleButton value="">Tanto faz</ToggleButton>
      {values.map((v) => <ToggleButton key={v} value={v}>{v}+</ToggleButton>)}
    </ToggleButtonGroup>
  </Box>
);

function MoneyField({ label, value, onChange }) {
  const [v, setV] = useState(value);
  useEffect(() => setV(value), [value]);
  const commit = () => v !== value && onChange(v);
  return <TextField label={label} value={v ? money(Number(v)) : ''} onChange={(e) => setV(e.target.value.replace(/\D/g, '').slice(0, 9))} onBlur={commit} onKeyDown={(e) => e.key === 'Enter' && commit()} slotProps={{ htmlInput: { inputMode: 'numeric' } }} />;
}

export default function Listings() {
  const { active, places, loading, error, refresh } = useCatalog();
  const { user, saveSearch, compare, toggleCompare } = useSession();
  const notify = useNotice();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const f = useMemo(() => filtersFromParams(params), [params]);
  const page = Math.max(1, Number(params.get('p')) || 1);
  const wide = useMediaQuery((t) => t.breakpoints.up('md'), { noSsr: true });
  const [map, setMap] = useState(wide);
  const [drawer, setDrawer] = useState(false);
  const [hover, setHover] = useState(null);
  const [phrase, setPhrase] = useState('');

  const results = useMemo(() => applyFilters(active, f), [active, f]);
  const pages = Math.max(1, Math.ceil(results.length / PER_PAGE));
  const current = Math.min(page, pages);
  const shown = results.slice((current - 1) * PER_PAGE, current * PER_PAGE);

  const update = (patch) => setParams(paramsFromFilters({ ...f, ...patch }), { replace: true });
  const goPage = (_, n) => { const p = paramsFromFilters(f); if (n > 1) p.set('p', n); setParams(p); window.scrollTo(0, 0); };
  const readPhrase = (e) => {
    e.preventDefault();
    if (!phrase.trim()) return;
    const found = parseQuery(phrase, places);
    // O que não for reconhecido como filtro vira busca por texto no bairro, cidade ou título.
    update(Object.keys(found).length ? { ...emptyFilters, sort: f.sort, ...found } : { place: phrase.trim() });
    setPhrase('');
  };
  const save = async () => {
    const q = paramsFromFilters(f).toString();
    if (!user) { navigate('/entrar', { state: { from: `/imoveis?${q}` } }); return; }
    try { await saveSearch({ query: q, label: describeFilters(f), seenAt: Date.now() }); notify('Busca salva em Minha conta.'); } catch { notify('A busca não foi salva. Tente de novo.', 'error'); }
  };

  const chips = [
    f.deal && ['deal', f.deal === 'rent' ? 'Alugar' : 'Comprar'], f.type && ['type', TYPES[f.type]], f.place && ['place', f.place],
    f.min && ['min', `De ${money(+f.min)}`], f.max && ['max', `Até ${money(+f.max)}`], f.beds && ['beds', `${f.beds}+ quartos`], f.baths && ['baths', `${f.baths}+ banheiros`],
    f.parking && ['parking', `${f.parking}+ vagas`], f.area && ['area', `${f.area}+ m²`], ...f.amenities.map((a) => [a, AMENITIES[a], true]),
  ].filter(Boolean);

  const filterPanel = (
    <Box sx={{ width: { xs: '100vw', sm: 380 }, p: 3, display: 'grid', gap: 2.5 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><Typography variant="h2">Filtros</Typography><IconButton aria-label="Fechar filtros" onClick={() => setDrawer(false)}><Close /></IconButton></Box>
      <TextField select label="Tipo" value={f.type} onChange={(e) => update({ type: e.target.value })}><MenuItem value="">Todos</MenuItem>{Object.entries(TYPES).map(([k, t]) => <MenuItem key={k} value={k}>{t}</MenuItem>)}</TextField>
      <TextField select label="Bairro ou cidade" value={places.includes(f.place) ? f.place : ''} onChange={(e) => update({ place: e.target.value })}><MenuItem value="">Todos</MenuItem>{places.map((p, i) => <MenuItem key={p + i} value={p}>{p}</MenuItem>)}</TextField>
      <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.5 }}><MoneyField label="Preço mínimo" value={f.min} onChange={(min) => update({ min })} /><MoneyField label="Preço máximo" value={f.max} onChange={(max) => update({ max })} /></Box>
      <Steps label="Quartos" value={f.beds} onChange={(beds) => update({ beds })} values={['1', '2', '3', '4']} />
      <Steps label="Banheiros" value={f.baths} onChange={(baths) => update({ baths })} values={['1', '2', '3']} />
      <Steps label="Vagas" value={f.parking} onChange={(parking) => update({ parking })} values={['1', '2', '3']} />
      <TextField select label="Área mínima" value={f.area} onChange={(e) => update({ area: e.target.value })}><MenuItem value="">Qualquer</MenuItem>{['40', '60', '80', '120', '200', '300'].map((a) => <MenuItem key={a} value={a}>{a} m²</MenuItem>)}</TextField>
      <Box><Typography variant="body2" sx={{ fontWeight: 600 }}>Precisa ter</Typography>
        <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr' }}>{Object.entries(AMENITIES).map(([k, t]) => <FormControlLabel key={k} sx={{ mr: 0 }} control={<Checkbox size="small" checked={f.amenities.includes(k)} onChange={(e) => update({ amenities: e.target.checked ? [...f.amenities, k] : f.amenities.filter((x) => x !== k) })} />} label={<Typography variant="body2">{t}</Typography>} />)}</Box>
      </Box>
      <Box sx={{ position: 'sticky', bottom: 0, zIndex: 5, bgcolor: '#fff', py: 1.5, display: 'flex', gap: 1 }}><Button fullWidth variant="contained" onClick={() => setDrawer(false)}>Ver {plural(results.length, 'imóvel', 'imóveis')}</Button><Button onClick={() => setParams({}, { replace: true })}>Limpar</Button></Box>
    </Box>
  );

  return (
    <Box>
      <Seo title={describeFilters(f)} description={`${plural(results.length, 'imóvel', 'imóveis')}. ${describeFilters(f)}.`} />
      <Box sx={{ borderBottom: 1, borderColor: 'divider', px: { xs: 2, md: 3 }, py: 1.5, display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'center' }}>
        <Box component="form" onSubmit={readPhrase} role="search" sx={{ flex: '1 1 320px', maxWidth: 560 }}>
          <TextField value={phrase} onChange={(e) => setPhrase(e.target.value)} placeholder="Ex.: apto 3 quartos na Praia da Costa até 1 milhão"
            slotProps={{ htmlInput: { 'aria-label': 'Descreva o imóvel que procura', maxLength: 200 }, input: { endAdornment: <InputAdornment position="end"><IconButton type="submit" edge="end" aria-label="Buscar"><Search /></IconButton></InputAdornment> } }} />
        </Box>
        <ToggleButtonGroup exclusive size="small" value={f.deal} onChange={(_, v) => update({ deal: v || '', min: '', max: '' })} aria-label="Negócio"><ToggleButton value="sale">Comprar</ToggleButton><ToggleButton value="rent">Alugar</ToggleButton></ToggleButtonGroup>
        <Button variant="outlined" startIcon={<Tune />} onClick={() => setDrawer(true)}>Filtros</Button>
        <Button startIcon={<MapOutlined />} onClick={() => setMap((m) => !m)} aria-pressed={map} sx={{ ml: { md: 'auto' } }}>{map ? 'Esconder mapa' : 'Mostrar mapa'}</Button>
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: map ? 'minmax(0, 1.25fr) minmax(0, 1fr)' : '1fr' } }}>
        <Box sx={{ px: { xs: 2, md: 3 }, py: 3, minWidth: 0, order: { xs: 2, md: 1 } }}>
          <Box sx={{ display: 'flex', gap: 2, alignItems: 'end', justifyContent: 'space-between', flexWrap: 'wrap', mb: 1.5 }}>
            <Box><Typography variant="h2" component="h1">{describeFilters(f)}</Typography><Typography color="text.secondary" aria-live="polite">{loading ? 'Carregando' : plural(results.length, 'imóvel encontrado', 'imóveis encontrados')}</Typography></Box>
            <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
              <Button startIcon={<BookmarkBorder />} onClick={save}>Salvar busca</Button>
              <TextField select value={f.sort} onChange={(e) => update({ sort: e.target.value })} sx={{ width: 160 }} slotProps={{ htmlInput: { 'aria-label': 'Ordenar' } }}>
                <MenuItem value="recent">Mais recentes</MenuItem><MenuItem value="price_asc">Menor preço</MenuItem><MenuItem value="price_desc">Maior preço</MenuItem><MenuItem value="area_desc">Maior área</MenuItem>
              </TextField>
            </Box>
          </Box>
          {chips.length > 0 && <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, mb: 2.5 }}>{chips.map(([k, t, am]) => <Chip key={k} size="small" label={t} onDelete={() => update(am ? { amenities: f.amenities.filter((x) => x !== k) } : { [k]: '' })} />)}</Box>}
          {error && <Alert severity="error" action={<Button color="inherit" onClick={refresh}>Tentar de novo</Button>}>Os imóveis não carregaram. Verifique a conexão.</Alert>}
          {!loading && !error && !results.length && (
            <Box sx={{ py: 6, maxWidth: '52ch' }}>
              <Typography variant="h3" sx={{ mb: 1 }}>Nenhum imóvel com todos esses filtros</Typography>
              <Typography color="text.secondary" sx={{ mb: 2 }}>Tire um dos filtros acima ou peça para um corretor procurar fora do site.</Typography>
              <Button variant="contained" onClick={() => setParams({}, { replace: true })}>Limpar filtros</Button><Button component={RouterLink} to="/contato" sx={{ ml: 1 }}>Pedir a um corretor</Button>
            </Box>
          )}
          <Box sx={{ display: 'grid', gap: 3, rowGap: 4, gridTemplateColumns: `repeat(auto-fill, minmax(${map ? 250 : 280}px, 1fr))` }}>
            {loading ? [0, 1, 2, 3, 4, 5].map((i) => <Skeleton key={i} variant="rectangular" height={280} />) : shown.map((p) => <PropertyTile key={p.id} p={p} compare onHover={setHover} active={hover === p.id} />)}
          </Box>
          {pages > 1 && <Pagination count={pages} page={current} onChange={goPage} color="primary" sx={{ mt: 5, '& ul': { justifyContent: 'center' } }} />}
        </Box>
        {map && <Box sx={{ order: { xs: 1, md: 2 }, position: { md: 'sticky' }, top: { md: 64 }, height: { xs: 300, md: 'calc(100vh - 64px)' }, bgcolor: 'mist' }}><Suspense fallback={null}><MapView properties={results} activeId={hover} onHover={setHover} /></Suspense></Box>}
      </Box>

      <Drawer anchor="right" open={drawer} onClose={() => setDrawer(false)}>{filterPanel}</Drawer>
      {compare.length > 0 && (
        <Box className="no-print" sx={{ position: 'fixed', left: { xs: 12, md: 24 }, bottom: { xs: 80, md: 20 }, zIndex: 1050, bgcolor: 'text.primary', color: '#fff', borderRadius: 1, pl: 2, pr: 1, py: 1, display: 'flex', gap: 1, alignItems: 'center', boxShadow: 4 }}>
          <Typography variant="body2">{plural(compare.length, 'imóvel', 'imóveis')} para comparar (até 3)</Typography>
          <Button size="small" color="inherit" component={RouterLink} to="/comparar" disabled={compare.length < 2} sx={{ '&.Mui-disabled': { color: 'rgba(255,255,255,.55)' } }}>Comparar</Button>
          <IconButton size="small" color="inherit" aria-label="Limpar comparação" onClick={() => compare.forEach((id) => toggleCompare(id))}><Close fontSize="small" /></IconButton>
        </Box>
      )}
    </Box>
  );
}
