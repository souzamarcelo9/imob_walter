import { Link as RouterLink } from 'react-router-dom';
import { Box, Button, LinearProgress, Link, Skeleton, Typography } from '@mui/material';
import { Head, LoadError, useLoad } from './shared';
import { listAllProperties, listLeads, listMetrics, listVisits } from '../../services/data';
import { LEAD_SOURCE, LEAD_STATUS, longDay, plural, shortDateTime, toDay } from '../../lib/format';

const Figure = ({ n, label, to }) => (
  <Box component={RouterLink} to={to} sx={{ color: 'text.primary', textDecoration: 'none', '&:hover p': { textDecoration: 'underline' } }}>
    <Typography component="span" sx={{ fontWeight: 680, fontSize: '2.2rem', fontStretch: '112%', letterSpacing: '-0.03em', display: 'block', lineHeight: 1.1 }}>{n.toLocaleString('pt-BR')}</Typography>
    <Typography variant="body2" color="text.secondary">{label}</Typography>
  </Box>
);

export default function Overview() {
  const { data, error, reload } = useLoad(async () => { const [props, leads, visits, metrics] = await Promise.all([listAllProperties(), listLeads(), listVisits(), listMetrics()]); return { props, leads, visits, metrics }; });
  if (error) return <LoadError retry={reload} />;
  if (!data) return <Skeleton variant="rectangular" height={320} />;
  const { props, leads, visits, metrics } = data;
  const today = toDay(new Date());
  const waiting = leads.filter((l) => l.status === 'new').sort((a, b) => a.createdAt - b.createdAt);
  const late = waiting.filter((l) => Date.now() - l.createdAt > 864e5);
  const upcoming = visits.filter((v) => v.date >= today && ['pending', 'confirmed'].includes(v.status));
  const views = Object.fromEntries(metrics.map((m) => [m.id, m.views]));
  const leadsBy = {}; leads.forEach((l) => { if (l.propertyId) leadsBy[l.propertyId] = (leadsBy[l.propertyId] || 0) + 1; });
  const top = props.filter((p) => p.published && views[p.id]).sort((a, b) => views[b.id] - views[a.id]).slice(0, 6);
  const online = props.filter((p) => p.published && ['for_sale', 'for_rent'].includes(p.status));
  const max = Math.max(1, ...Object.keys(LEAD_STATUS).map((k) => leads.filter((l) => l.status === k).length));
  return (
    <>
      <Head title="Visão geral"><Button component={RouterLink} to="/painel/imoveis/novo" variant="contained">Cadastrar imóvel</Button></Head>
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 3, borderBottom: 1, borderColor: 'divider', pb: 3, mb: 4 }}>
        <Figure n={online.length} label="imóveis no ar" to="/painel/imoveis" />
        <Figure n={waiting.length} label="leads sem resposta" to="/painel/leads" />
        <Figure n={upcoming.length} label="visitas marcadas" to="/painel/visitas" />
        <Figure n={leads.filter((l) => l.status === 'won').length} label="negócios fechados" to="/painel/leads" />
      </Box>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: 'repeat(2, minmax(0, 1fr))' }, gap: 5 }}>
        <Box component="section">
          <Typography variant="h3" component="h2" sx={{ mb: 1 }}>Responda primeiro</Typography>
          {late.length > 0 && <Typography variant="body2" color="error.main" sx={{ mb: 1 }}>{plural(late.length, 'lead espera', 'leads esperam')} há mais de um dia.</Typography>}
          {!waiting.length && <Typography color="text.secondary">Todos os leads já foram atendidos.</Typography>}
          {waiting.slice(0, 6).map((l) => <Box key={l.id} sx={{ py: 1, borderBottom: 1, borderColor: 'divider' }}><Link component={RouterLink} to={`/painel/leads?id=${l.id}`} sx={{ fontWeight: 600 }}>{l.name}</Link><Typography variant="body2" color="text.secondary">{LEAD_SOURCE[l.source]}{l.propertyTitle && `: ${l.propertyTitle}`}, {shortDateTime(l.createdAt)}</Typography></Box>)}
        </Box>
        <Box component="section">
          <Typography variant="h3" component="h2" sx={{ mb: 1 }}>Próximas visitas</Typography>
          {!upcoming.length && <Typography color="text.secondary">Nenhuma visita marcada.</Typography>}
          {upcoming.slice(0, 6).map((v) => <Box key={v.id} sx={{ py: 1, borderBottom: 1, borderColor: 'divider' }}><Typography sx={{ fontWeight: 600 }}>{longDay(v.date)}, {v.time}</Typography><Typography variant="body2" color="text.secondary">{v.name}, {v.propertyTitle}</Typography></Box>)}
        </Box>
        <Box component="section">
          <Typography variant="h3" component="h2" sx={{ mb: 1.5 }}>Leads por etapa</Typography>
          {Object.entries(LEAD_STATUS).map(([k, t]) => { const n = leads.filter((l) => l.status === k).length; return <Box key={k} sx={{ display: 'grid', gridTemplateColumns: '100px 1fr 36px', gap: 1.5, alignItems: 'center', py: 0.6 }}><Typography variant="body2" id={`etapa-${k}`}>{t}</Typography><LinearProgress aria-labelledby={`etapa-${k}`} variant="determinate" value={(n / max) * 100} sx={{ height: 10, borderRadius: '2px', bgcolor: 'mist' }} /><Typography variant="body2" sx={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{n}</Typography></Box>; })}
        </Box>
        <Box component="section">
          <Typography variant="h3" component="h2" sx={{ mb: 1 }}>Mais vistos</Typography>
          {!top.length && <Typography color="text.secondary">As visualizações aparecem quando o site começar a receber visitas.</Typography>}
          {top.map((p) => <Box key={p.id} sx={{ display: 'flex', flexWrap: 'wrap', columnGap: 2, py: 0.8, borderBottom: 1, borderColor: 'divider' }}><Link component={RouterLink} to={`/painel/imoveis/${p.id}`} sx={{ flex: '1 1 220px' }}>{p.title}</Link><Typography variant="body2" sx={{ whiteSpace: 'nowrap' }}>{plural(views[p.id], 'visualização', 'visualizações')}, {plural(leadsBy[p.id] || 0, 'lead', 'leads')}</Typography></Box>)}
        </Box>
      </Box>
    </>
  );
}
