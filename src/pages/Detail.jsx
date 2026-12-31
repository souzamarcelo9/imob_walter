import { lazy, Suspense, useEffect, useState } from 'react';
import { Link as RouterLink, useParams } from 'react-router-dom';
import { Alert, Box, Breadcrumbs, Button, Chip, Container, Dialog, IconButton, Link, Skeleton, Typography } from '@mui/material';
import ChevronLeft from '@mui/icons-material/ChevronLeft';
import ChevronRight from '@mui/icons-material/ChevronRight';
import Close from '@mui/icons-material/Close';
import EventAvailable from '@mui/icons-material/EventAvailable';
import IosShare from '@mui/icons-material/IosShare';
import PrintOutlined from '@mui/icons-material/PrintOutlined';
import WhatsApp from '@mui/icons-material/WhatsApp';
import Check from '@mui/icons-material/Check';
import { Seo } from '../components/Page';
import Photo from '../components/Photo';
import LeadForm from '../components/LeadForm';
import Simulator from '../components/Simulator';
import PropertyTile, { dropped, FavoriteButton } from '../components/PropertyTile';
import { useCatalog } from '../context/CatalogContext';
import { useSession } from '../context/SessionContext';
import { useNotice } from '../context/NoticeContext';
import { countView, getProperty } from '../services/data';
import { similar } from '../lib/search';
import { AMENITIES, area, img, isRent, money, plural, priceLabel, STATUS, TYPES, whatsappUrl } from '../lib/format';

const MapView = lazy(() => import('../components/MapView'));

function Gallery({ p }) {
  const [at, setAt] = useState(null);
  const n = p.images.length;
  const move = (d) => setAt((i) => (i + d + n) % n);
  const open = (i) => ({ component: 'button', type: 'button', onClick: () => setAt(i), 'aria-label': `Ampliar foto ${i + 1} de ${n}` });
  if (!n) return <Photo src="" alt="Imóvel sem fotos" ratio="21 / 9" />;
  const side = p.images.slice(1, 5);
  return (
    <Box sx={{ position: 'relative' }}>
      <Box sx={{ display: 'grid', gap: 0.75, gridTemplateColumns: { xs: '1fr', md: side.length > 2 ? '2fr 1fr 1fr' : side.length ? '2fr 1fr' : '1fr' }, gridTemplateRows: { md: side.length ? '1fr 1fr' : 'auto' }, height: { md: 'min(62vh, 540px)' }, '& button': { border: 0, p: 0, cursor: 'zoom-in', width: '100%', display: 'block' } }}>
        <Photo src={p.images[0]} alt={`${p.title}, foto principal`} w={1200} eager ratio={{ xs: '4 / 3', md: 'auto' }} sx={{ gridRow: { md: 'span 2' }, height: { md: '100%' } }} {...open(0)} />
        {side.map((s, i) => <Photo key={s} src={s} alt={`${p.title}, foto ${i + 2}`} w={600} ratio="auto" sx={{ display: { xs: 'none !important', md: 'block !important' }, height: '100%', gridRow: side.length === 1 || (side.length === 3 && i === 2) ? 'span 2' : 'auto', gridColumn: side.length === 3 && i === 2 ? 3 : 'auto' }} {...open(i + 1)} />)}
      </Box>
      <Button className="no-print" size="small" variant="contained" onClick={() => setAt(0)} sx={{ position: 'absolute', right: 12, bottom: 12, bgcolor: '#fff', color: 'text.primary', '&:hover': { bgcolor: '#fff' } }}>Ver {plural(n, 'foto', 'fotos')}</Button>
      <Dialog fullScreen open={at !== null} onClose={() => setAt(null)} onKeyDown={(e) => { if (e.key === 'ArrowRight') move(1); if (e.key === 'ArrowLeft') move(-1); }} slotProps={{ paper: { sx: { bgcolor: '#101820', color: '#fff' }, 'aria-label': 'Galeria de fotos' } }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', p: 1.5 }}><Typography variant="body2">{(at ?? 0) + 1} de {n}</Typography><IconButton color="inherit" aria-label="Fechar galeria" onClick={() => setAt(null)}><Close /></IconButton></Box>
        <Box sx={{ flex: 1, minHeight: 0, display: 'flex', alignItems: 'center', gap: 1, px: 1, pb: 3 }}>
          <IconButton color="inherit" aria-label="Foto anterior" onClick={() => move(-1)}><ChevronLeft fontSize="large" /></IconButton>
          {at !== null && <Box component="img" src={img(p.images[at], 1800)} alt={`${p.title}, foto ${at + 1}`} sx={{ flex: 1, minWidth: 0, height: '100%', objectFit: 'contain' }} />}
          <IconButton color="inherit" aria-label="Próxima foto" onClick={() => move(1)}><ChevronRight fontSize="large" /></IconButton>
        </Box>
      </Dialog>
    </Box>
  );
}

// Só incorpora vídeos e tours de serviços conhecidos; qualquer outro endereço vira link.
function embed(url) {
  try {
    const u = new URL(url); const h = u.hostname.replace(/^www\./, '');
    if (h === 'youtu.be') return `https://www.youtube-nocookie.com/embed/${u.pathname.slice(1)}`;
    if (h === 'youtube.com') return `https://www.youtube-nocookie.com/embed/${u.searchParams.get('v') || u.pathname.split('/').pop()}`;
    if (h === 'vimeo.com') return `https://player.vimeo.com/video/${u.pathname.split('/').pop()}`;
    if (h === 'my.matterport.com' || h === 'kuula.co') return u.href;
  } catch { /* endereço inválido */ }
  return null;
}
const Media = ({ url, title }) => {
  if (!url?.startsWith('https://')) return null;
  const src = embed(url);
  return src ? <Box component="iframe" src={src} title={title} loading="lazy" allowFullScreen sx={{ width: '100%', aspectRatio: '16 / 9', border: 0, display: 'block' }} /> : <Link href={url} target="_blank" rel="noopener noreferrer">{title}</Link>;
};

const Section = ({ title, children }) => <Box component="section" sx={{ borderTop: 1, borderColor: 'divider', pt: 3.5, mt: 4 }}><Typography variant="h2" sx={{ mb: 2 }}>{title}</Typography>{children}</Box>;

export default function Detail() {
  const { id } = useParams();
  const { properties, active, brand } = useCatalog();
  const { isStaff, isAdmin, user } = useSession();
  const notify = useNotice();
  const cached = properties.find((x) => x.id === id);
  const [state, setState] = useState({ id: null, p: null, error: false });
  const p = cached || (state.id === id ? state.p : null);
  const done = cached || state.id === id;

  useEffect(() => {
    if (cached) return undefined;
    let on = true;
    getProperty(id).then((x) => on && setState({ id, p: x, error: false })).catch(() => on && setState({ id, p: null, error: true }));
    return () => { on = false; };
  }, [id, cached]);
  const live = p?.published;
  useEffect(() => { if (live && !isStaff) countView(id); }, [live, id, isStaff]);

  if (!done) return <Container maxWidth="xl" sx={{ pt: 3 }}><Skeleton variant="rectangular" height={460} /><Skeleton height={60} width="50%" /></Container>;
  if (!p) return <Container maxWidth="md" sx={{ pt: 8 }}><Seo title="Imóvel indisponível" /><Typography variant="h1" sx={{ mb: 2 }}>{state.error ? 'O imóvel não carregou' : 'Este imóvel saiu do ar'}</Typography><Typography sx={{ mb: 3 }}>{state.error ? 'Verifique a conexão e abra a página de novo.' : 'Ele pode ter sido vendido, alugado ou retirado pelo proprietário.'}</Typography><Button component={RouterLink} to="/imoveis" variant="contained">Ver imóveis disponíveis</Button></Container>;

  const rent = isRent(p);
  const closed = p.status === 'sold' || p.status === 'rented';
  const monthly = (p.condominiumFee || 0) + (p.iptu || 0) / 12;
  const url = window.location.href;
  const wa = brand.whatsapp && whatsappUrl(brand.whatsapp, `Olá! Tenho interesse no imóvel ${p.code ? `${p.code}, ` : ''}${p.title}, ${priceLabel(p)}. ${url}`);
  const share = async () => {
    try { if (navigator.share) await navigator.share({ title: p.title, url }); else { await navigator.clipboard.writeText(url); notify('Link copiado.'); } } catch (e) { if (e.name !== 'AbortError') notify('Não foi possível compartilhar.', 'error'); }
  };
  const specs = [
    ['Área', p.area > 0 && area(p.area)], ['Quartos', p.bedrooms > 0 && `${p.bedrooms}${p.suites > 0 ? ` (${plural(p.suites, 'suíte', 'suítes')})` : ''}`], ['Banheiros', p.bathrooms], ['Vagas', p.parkingSpots],
    ['Ano', p.yearBuilt], ['Tipo', TYPES[p.type]], ['Preço por m²', !rent && p.area > 0 && p.type !== 'farm' && money(p.price / p.area)],
  ].filter(([, v]) => v);
  const amen = Object.entries(AMENITIES).filter(([k]) => p[k]);
  const alike = similar(active, p);
  const schema = { '@context': 'https://schema.org', '@type': 'RealEstateListing', name: p.title, description: p.description, url, image: p.images.slice(0, 5).map((i) => img(i, 1200)), offers: { '@type': 'Offer', price: p.price, priceCurrency: 'BRL', availability: `https://schema.org/${closed ? 'SoldOut' : 'InStock'}` } };

  return (
    <>
      <Seo title={`${p.title}, ${p.neighborhood}`} description={p.description} image={img(p.images[0], 1200)} />
      {!p.demo && <script type="application/ld+json">{JSON.stringify(schema).replace(/</g, '\\u003c')}</script>}
      <Container maxWidth="xl" sx={{ pt: 2 }}>
        <Box className="no-print" sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1, gap: 1 }}>
          <Breadcrumbs sx={{ fontSize: '0.875rem', minWidth: 0 }}>
            <Link component={RouterLink} to={`/imoveis?deal=${rent ? 'rent' : 'sale'}`} color="inherit">{rent ? 'Alugar' : 'Comprar'}</Link>
            <Link component={RouterLink} to={`/imoveis?deal=${rent ? 'rent' : 'sale'}&place=${encodeURIComponent(p.neighborhood)}`} color="inherit">{p.neighborhood}</Link>
          </Breadcrumbs>
          <Box sx={{ display: 'flex', gap: 0.5 }}>
            {(isAdmin || (isStaff && p.agentId === user?.uid)) && <Button size="small" component={RouterLink} to={`/painel/imoveis/${p.id}`}>Editar</Button>}
            <IconButton aria-label="Compartilhar" onClick={share}><IosShare fontSize="small" /></IconButton>
            <IconButton aria-label="Imprimir ficha" onClick={() => window.print()} sx={{ display: { xs: 'none', sm: 'inline-flex' } }}><PrintOutlined fontSize="small" /></IconButton>
            <FavoriteButton property={p} />
          </Box>
        </Box>
        <Gallery key={p.id} p={p} />

        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 1fr) 360px' }, gap: { xs: 4, md: 8 }, mt: 4 }}>
          <Box sx={{ minWidth: 0 }}>
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 1.5 }}>
              <Chip size="small" label={STATUS[p.status]} color={closed ? 'default' : 'primary'} />
              {dropped(p) && <Chip size="small" color="secondary" label="Baixou o preço" />}
              {!p.published && <Chip size="small" color="warning" label="Rascunho, só a equipe vê" />}
              {p.demo && <Chip size="small" variant="outlined" label="Imóvel ilustrativo" />}
              {p.code && <Typography variant="body2" color="text.secondary" sx={{ alignSelf: 'center' }}>Código {p.code}</Typography>}
            </Box>
            <Typography variant="h1">{p.title}</Typography>
            <Typography color="text.secondary" sx={{ mt: 1 }}>{p.neighborhood}, {p.city}/{p.state}</Typography>
            <Box component="dl" sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: 2, mt: 4, mb: 0 }}>
              {specs.map(([k, v]) => <Box key={k}><Typography component="dt" variant="body2" color="text.secondary">{k}</Typography><Typography component="dd" sx={{ m: 0, fontWeight: 650, fontSize: '1.15rem' }}>{v}</Typography></Box>)}
            </Box>
            <Section title="Sobre o imóvel"><Typography sx={{ whiteSpace: 'pre-line', maxWidth: '68ch' }}>{p.description}</Typography></Section>
            {amen.length > 0 && <Section title="O que tem"><Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0, display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(190px, 1fr))', gap: 1 }}>{amen.map(([k, t]) => <Box component="li" key={k} sx={{ display: 'flex', gap: 1, alignItems: 'center' }}><Check fontSize="small" color="primary" />{t}</Box>)}</Box></Section>}
            {(p.virtualTour || p.video) && <Section title="Vídeo e tour virtual"><Box sx={{ display: 'grid', gap: 2 }}><Media url={p.virtualTour} title="Tour virtual" /><Media url={p.video} title="Vídeo do imóvel" /></Box></Section>}
            {Boolean(p.lat && p.lng) && <Section title="Onde fica"><Typography color="text.secondary" sx={{ mb: 1.5 }}>A área marcada é aproximada. O endereço completo é informado ao marcar a visita.</Typography><Box className="no-print" sx={{ height: 340, bgcolor: 'mist' }}><Suspense fallback={null}><MapView properties={[p]} approximate /></Suspense></Box></Section>}
            {!rent && !closed && p.price > 0 && <Box className="no-print"><Section title="Simule o financiamento"><Simulator key={p.id} price={p.price} /></Section></Box>}
          </Box>

          <Box component="aside">
            <Box sx={{ position: { md: 'sticky' }, top: 88 }}>
              <Typography sx={{ fontWeight: 700, fontSize: '2rem', fontStretch: '112%', letterSpacing: '-0.02em', lineHeight: 1.15 }}>{priceLabel(p)}</Typography>
              {dropped(p) && <Typography color="text.secondary">Antes, <s>{money(p.previousPrice)}</s></Typography>}
              {(p.condominiumFee > 0 || p.iptu > 0) && (
                <Box sx={{ mt: 1, color: 'text.secondary', fontSize: '0.92rem' }}>
                  {p.condominiumFee > 0 && <div>Condomínio {money(p.condominiumFee)} por mês</div>}
                  {p.iptu > 0 && <div>IPTU {money(p.iptu)} por ano</div>}
                  {rent && <Box sx={{ color: 'text.primary', fontWeight: 650, mt: 0.5 }}>Total de cerca de {money(p.price + monthly)} por mês</Box>}
                </Box>
              )}
              {closed ? <Alert severity="info" sx={{ mt: 2 }}>Este imóvel já foi {p.status === 'sold' ? 'vendido' : 'alugado'}.</Alert> : (
                <Box className="no-print" sx={{ display: 'grid', gap: 1, my: 2.5 }}>
                  <Button component={RouterLink} to={`/agendar/${p.id}`} variant="contained" size="large" startIcon={<EventAvailable />}>Agendar visita</Button>
                  {wa && <Button href={wa} target="_blank" rel="noopener" variant="outlined" size="large" startIcon={<WhatsApp />}>Conversar no WhatsApp</Button>}
                </Box>
              )}
              {(p.agentName || brand.phone) && <Typography variant="body2" sx={{ mb: 2 }}>{p.agentName && <>Corretor responsável: <b>{p.agentName}</b>{p.agentCreci && `, CRECI ${p.agentCreci}`}<br /></>}{brand.phone}</Typography>}
              <Box className="no-print" sx={{ bgcolor: 'mist', p: 2.5, borderRadius: 1 }}>
                <Typography variant="h3" sx={{ mb: 1.5 }}>Pergunte sobre este imóvel</Typography>
                <LeadForm key={p.id} source="property" property={p} defaultMessage="Tenho interesse neste imóvel e gostaria de mais informações." />
              </Box>
            </Box>
          </Box>
        </Box>

        {alike.length > 0 && <Box className="no-print" sx={{ mt: 8 }}><Typography variant="h2" sx={{ mb: 3 }}>Parecidos com este</Typography><Box sx={{ display: 'grid', gap: 3, gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' } }}>{alike.map((x) => <PropertyTile key={x.id} p={x} />)}</Box></Box>}
      </Container>
      {!closed && (
        <Box className="no-print" sx={{ display: { xs: 'flex', md: 'none' }, position: 'sticky', bottom: 0, zIndex: 1090, bgcolor: '#fff', borderTop: 1, borderColor: 'divider', p: 1.25, gap: 1, alignItems: 'center', mt: 4 }}>
          <Typography sx={{ fontWeight: 680, flex: 1 }}>{priceLabel(p)}</Typography>
          {wa && <IconButton href={wa} target="_blank" rel="noopener" aria-label="Conversar no WhatsApp" color="primary"><WhatsApp /></IconButton>}
          <Button component={RouterLink} to={`/agendar/${p.id}`} variant="contained">Agendar visita</Button>
        </Box>
      )}
    </>
  );
}
