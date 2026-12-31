import { useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Alert, Box, Button, Container, Link, Skeleton, Slider, Typography } from '@mui/material';
import { Seo } from '../components/Page';
import SearchSentence from '../components/SearchSentence';
import PropertyTile, { dropped } from '../components/PropertyTile';
import { useCatalog } from '../context/CatalogContext';
import { img, money, plural } from '../lib/format';
import { affordable } from '../lib/finance';
import { applyFilters, emptyFilters } from '../lib/search';

function Budget() {
  const { active, brand } = useCatalog();
  const [income, setIncome] = useState(12000);
  const [down, setDown] = useState(120000);
  const { price } = affordable({ income, down, years: 30, annualRate: brand.annualRate });
  const max = Math.floor(price / 10000) * 10000;
  const n = applyFilters(active, { ...emptyFilters, deal: 'sale', max: String(max) }).length;
  return (
    <Box sx={{ bgcolor: 'mist', mt: { xs: 8, md: 12 } }}>
      <Container maxWidth="xl" sx={{ py: { xs: 5, md: 8 }, display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1.1fr' }, gap: { xs: 4, md: 10 } }}>
        <Box>
          <Typography variant="h2" sx={{ mb: 3 }}>Que imóvel cabe na sua renda?</Typography>
          <Typography id="renda">Renda da família por mês: <b>{money(income)}</b></Typography>
          <Slider aria-labelledby="renda" min={3000} max={50000} step={500} value={income} onChange={(_, v) => setIncome(v)} />
          <Typography id="entrada" sx={{ mt: 1 }}>Entrada, somando o FGTS: <b>{money(down)}</b></Typography>
          <Slider aria-labelledby="entrada" min={20000} max={1000000} step={10000} value={down} onChange={(_, v) => setDown(v)} />
        </Box>
        <Box aria-live="polite" sx={{ alignSelf: 'end' }}>
          <Typography>Com esses valores, dá para comprar um imóvel de até</Typography>
          <Typography sx={{ fontWeight: 680, fontStretch: '115%', letterSpacing: '-0.03em', fontSize: 'clamp(2.4rem, 1.6rem + 3.4vw, 4.2rem)', lineHeight: 1.1, color: 'primary.main', my: 0.5 }}>{money(max)}</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2, maxWidth: '58ch' }}>Estimativa em 30 anos pelo SAC, com juros de {brand.annualRate.toLocaleString('pt-BR')}% ao ano e parcela inicial de até 30% da renda, sem seguros nem TR. O banco define o valor aprovado.</Typography>
          <Button component={RouterLink} to={`/imoveis?deal=sale&max=${max}`} variant="contained">{n ? `Ver ${plural(n, 'imóvel', 'imóveis')} nesse valor` : 'Ver imóveis à venda'}</Button>
          <Button component={RouterLink} to="/financiamento" sx={{ ml: { sm: 1 } }}>Simular parcelas</Button>
        </Box>
      </Container>
    </Box>
  );
}

export default function Home() {
  const { active, neighborhoods, count, loading, error, brand, refresh } = useCatalog();
  const featured = active.filter((p) => p.featured).slice(0, 5);
  const show = featured.length ? featured : active.slice(0, 5);
  const shown = new Set(show.map((p) => p.id));
  const news = active.filter((p) => !shown.has(p.id)).sort((a, b) => dropped(b) - dropped(a) || (b.createdAt || 0) - (a.createdAt || 0)).slice(0, 8);
  return (
    <>
      <Seo />
      <Box sx={{ position: 'relative', minHeight: { md: 'min(680px, calc(100vh - 64px))' }, display: 'flex', alignItems: 'flex-end', bgcolor: 'primary.main' }}>
        <Box component="img" src={img(brand.heroImage, 1800)} alt="" fetchPriority="high" onError={(e) => { e.currentTarget.style.display = 'none'; }} sx={{ position: { xs: 'relative', md: 'absolute' }, inset: 0, width: '100%', height: { xs: 230, md: '100%' }, objectFit: 'cover', display: 'block' }} />
      </Box>
      <Container maxWidth="xl" sx={{ position: 'relative' }}>
        <Box sx={{ bgcolor: '#fff', mt: { xs: 0, md: '-340px' }, ml: { md: -3 }, p: { xs: 0, md: 5 }, pt: { xs: 3, md: 5 }, width: { md: 760 }, maxWidth: '100%', minHeight: { md: 340 } }}><SearchSentence /></Box>
      </Container>

      {error && <Container maxWidth="xl" sx={{ mt: 4 }}><Alert severity="error" action={<Button color="inherit" onClick={refresh}>Tentar de novo</Button>}>Os imóveis não carregaram. Verifique a conexão.</Alert></Container>}

      <Container maxWidth="xl" component="section" sx={{ mt: { xs: 7, md: 9 } }}>
        <Typography variant="h2" sx={{ mb: 3 }}>Escolhas dos corretores</Typography>
        {loading ? (
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' }, gap: 3 }}>{[0, 1, 2].map((i) => <Skeleton key={i} variant="rectangular" height={260} />)}</Box>
        ) : !show.length && !error ? <Typography color="text.secondary">Os primeiros imóveis entram no ar em breve.</Typography> : (
          <Box sx={{ display: 'grid', gap: 3, rowGap: 4, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: '2fr 1fr 1fr' }, '& > :first-of-type': { gridRow: { md: 'span 2' }, gridColumn: { sm: '1 / -1', md: 'auto' } } }}>
            {show.map((p, i) => <PropertyTile key={p.id} p={p} big={i === 0} />)}
          </Box>
        )}
      </Container>

      {neighborhoods.length > 0 && (
        <Container maxWidth="xl" component="section" sx={{ mt: { xs: 8, md: 12 } }}>
          <Typography variant="h2" sx={{ mb: 2 }}>Procure pelo bairro</Typography>
          <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0, display: 'flex', flexWrap: 'wrap', columnGap: { xs: 2.5, md: 4 }, rowGap: 0.5 }}>
            {neighborhoods.slice(0, 18).map((n) => (
              <li key={n}>
                <Link component={RouterLink} to={`/imoveis?place=${encodeURIComponent(n)}`} sx={{ fontSize: `clamp(1.15rem, ${1 + Math.min(count[n], 4) * 0.12}rem + 1vw, ${1.35 + Math.min(count[n], 4) * 0.28}rem)`, fontWeight: 560, fontStretch: '108%', letterSpacing: '-0.02em', lineHeight: 1.35 }}>
                  {n}<Typography component="span" color="text.secondary" sx={{ ml: 0.75, fontSize: '0.9rem', letterSpacing: 0 }}>{count[n]}</Typography>
                </Link>
              </li>
            ))}
          </Box>
        </Container>
      )}

      <Budget />

      {news.length > 0 && (
        <Container maxWidth="xl" component="section" sx={{ mt: { xs: 8, md: 12 } }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', mb: 3, gap: 2 }}>
            <Typography variant="h2">Novos e com preço reduzido</Typography>
            <Link component={RouterLink} to="/imoveis" sx={{ fontWeight: 600, whiteSpace: 'nowrap' }}>Ver todos</Link>
          </Box>
          <Box sx={{ display: 'grid', gridAutoFlow: 'column', gridAutoColumns: { xs: '78%', sm: '42%', md: '23.6%' }, gap: 3, overflowX: 'auto', scrollSnapType: 'x proximity', pb: 2, '& > *': { scrollSnapAlign: 'start' } }} tabIndex={0} role="group" aria-label="Novos e com preço reduzido">
            {news.map((p) => <PropertyTile key={p.id} p={p} w={480} />)}
          </Box>
        </Container>
      )}

      <Container maxWidth="xl" component="section" sx={{ mt: { xs: 8, md: 12 } }}>
        <Box sx={{ borderTop: 1, borderBottom: 1, borderColor: 'divider', py: { xs: 4, md: 6 }, display: 'flex', flexWrap: 'wrap', gap: 3, alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ maxWidth: '56ch' }}>
            <Typography variant="h2" sx={{ mb: 1 }}>Tem um imóvel para vender ou alugar?</Typography>
            <Typography color="text.secondary">Conte o básico sobre ele. Um corretor avalia o valor e combina a visita para as fotos.</Typography>
          </Box>
          <Button component={RouterLink} to="/anunciar" variant="contained" color="secondary" size="large">Anunciar meu imóvel</Button>
        </Box>
      </Container>
    </>
  );
}
