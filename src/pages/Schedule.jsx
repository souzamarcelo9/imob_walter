import { useEffect, useMemo, useState } from 'react';
import { Link as RouterLink, useParams } from 'react-router-dom';
import { Alert, Box, Button, Skeleton, TextField, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import Page from '../components/Page';
import Photo from '../components/Photo';
import { Consent } from '../components/LeadForm';
import { useCatalog } from '../context/CatalogContext';
import { useSession } from '../context/SessionContext';
import { busySlots, createVisit, getProperty, VISIT_TIMES } from '../services/data';
import { digits, longDay, maskPhone, parseDay, priceLabel, toDay } from '../lib/format';

// Próximos 14 dias de atendimento, a partir de amanhã, sem domingo e feriado nacional fixo; sábado só de manhã.
const HOLIDAYS = ['01-01', '04-21', '05-01', '09-07', '10-12', '11-02', '11-15', '11-20', '12-25'];
const nextDays = () => {
  const out = []; const d = new Date();
  while (out.length < 14) { d.setDate(d.getDate() + 1); if (d.getDay() !== 0 && !HOLIDAYS.includes(toDay(d).slice(5))) out.push(toDay(d)); }
  return out;
};
const timesFor = (day) => (parseDay(day).getDay() === 6 ? VISIT_TIMES.filter((t) => t < '12:00') : VISIT_TIMES);

export default function Schedule() {
  const { id } = useParams();
  const { properties, loading } = useCatalog();
  const { user, client } = useSession();
  const days = useMemo(nextDays, []);
  const [p, setP] = useState(undefined);
  const [busy, setBusy] = useState(new Set());
  const [f, setF] = useState({ date: days[0], time: '', mode: 'presencial', name: '', email: '', phone: '', message: '' });
  const [consent, setConsent] = useState(false);
  const [state, setState] = useState('idle');
  const [error, setError] = useState('');

  useEffect(() => { if (!loading) { const x = properties.find((y) => y.id === id); if (x) setP(x); else getProperty(id).then(setP).catch(() => setP(null)); } }, [id, loading, properties]);
  useEffect(() => { busySlots(id).then(setBusy).catch(() => {}); }, [id]);
  useEffect(() => { if (user) setF((x) => ({ ...x, name: x.name || client?.name || user.name || '', email: x.email || user.email || '', phone: x.phone || client?.phone || '' })); }, [user, client]);

  const set = (k) => (e) => setF((x) => ({ ...x, [k]: k === 'phone' ? maskPhone(e.target.value) : e.target.value }));
  const send = async (e) => {
    e.preventDefault(); setError('');
    if (!f.time) { setError('Escolha um horário.'); return; }
    if (digits(f.phone).length < 10) { setError('Digite o telefone com DDD.'); return; }
    setState('sending');
    try { await createVisit({ property: p, user, form: f }); setState('done'); } catch (err) {
      setState('idle');
      const fresh = await busySlots(id).catch(() => null);
      if (fresh?.has(`${f.date}_${f.time}`)) { setBusy(fresh); setF((x) => ({ ...x, time: '' })); setError('Alguém reservou esse horário agora há pouco. Escolha outro.'); } else { console.error(err); setError('A visita não foi registrada. Confira a internet e tente de novo.'); }
    }
  };

  if (p === undefined) return <Page title="Agendar visita"><Skeleton variant="rectangular" height={300} /></Page>;
  if (!p || !['for_sale', 'for_rent'].includes(p.status)) return <Page title="Este imóvel não recebe visitas agora"><Button component={RouterLink} to="/imoveis" variant="contained">Ver imóveis disponíveis</Button></Page>;
  if (state === 'done') {
    return (
      <Page title="Pedido de visita enviado">
        <Typography sx={{ fontSize: '1.15rem', mb: 1 }}><b>{p.title}</b>, {longDay(f.date)} às {f.time}, {f.mode === 'video' ? 'por vídeo' : 'no local'}.</Typography>
        <Typography color="text.secondary" sx={{ mb: 3 }}>O horário está reservado para você. Um corretor confirma pelo telefone {f.phone}{p.address ? '' : ' e passa o endereço completo'}.</Typography>
        <Button component={RouterLink} to="/imoveis" variant="contained">Continuar vendo imóveis</Button>
        {user && <Button component={RouterLink} to="/minha-conta" sx={{ ml: 1 }}>Ver minhas visitas</Button>}
      </Page>
    );
  }
  return (
    <Page title="Agendar visita" seo={`Agendar visita, ${p.title}`}>
      <Box component={RouterLink} to={`/imovel/${p.id}`} sx={{ display: 'flex', gap: 2, alignItems: 'center', color: 'text.primary', textDecoration: 'none', mb: 4 }}>
        <Photo src={p.images[0]} alt="" w={240} sx={{ width: 120, flex: 'none', borderRadius: '3px' }} />
        <Box><Typography sx={{ fontWeight: 650 }}>{p.title}</Typography><Typography color="text.secondary">{p.neighborhood}, {p.city}</Typography><Typography>{priceLabel(p)}</Typography></Box>
      </Box>
      <Box component="form" onSubmit={send} sx={{ display: 'grid', gap: 3 }}>
        <Box>
          <Typography variant="h3" sx={{ mb: 1 }}>Dia</Typography>
          <ToggleButtonGroup exclusive value={f.date} onChange={(_, v) => v && setF((x) => ({ ...x, date: v, time: '' }))} aria-label="Dia da visita" sx={{ flexWrap: 'wrap', gap: 1, '& .MuiToggleButton-root': { border: '1px solid', borderColor: 'divider', borderRadius: 1, m: 0, width: 76, flexDirection: 'column', lineHeight: 1.3, py: 1 } }}>
            {days.map((d) => { const x = parseDay(d); return <ToggleButton key={d} value={d} aria-label={longDay(d)}><span style={{ fontWeight: 400 }}>{x.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '')}</span><span>{x.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}</span></ToggleButton>; })}
          </ToggleButtonGroup>
        </Box>
        <Box>
          <Typography variant="h3" sx={{ mb: 1 }}>Horário</Typography>
          <ToggleButtonGroup exclusive value={f.time} onChange={(_, v) => setF((x) => ({ ...x, time: v || '' }))} aria-label="Horário da visita" sx={{ flexWrap: 'wrap', gap: 1, '& .MuiToggleButton-root': { border: '1px solid', borderColor: 'divider', borderRadius: 1, m: 0, width: 76 } }}>
            {timesFor(f.date).map((t) => { const no = busy.has(`${f.date}_${t}`); return <ToggleButton key={t} value={t} disabled={no} aria-label={no ? `${t}, ocupado` : t} sx={no ? { textDecoration: 'line-through' } : undefined}>{t}</ToggleButton>; })}
          </ToggleButtonGroup>
        </Box>
        <Box>
          <Typography variant="h3" sx={{ mb: 1 }}>Como prefere</Typography>
          <ToggleButtonGroup exclusive size="small" value={f.mode} onChange={(_, v) => v && setF((x) => ({ ...x, mode: v }))} aria-label="Tipo de visita"><ToggleButton value="presencial">No local</ToggleButton><ToggleButton value="video">Por vídeo</ToggleButton></ToggleButtonGroup>
        </Box>
        <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { sm: '1fr 1fr' } }}>
          <TextField label="Nome" required autoComplete="name" value={f.name} onChange={set('name')} slotProps={{ htmlInput: { maxLength: 120 } }} />
          <TextField label="Telefone com DDD" required type="tel" autoComplete="tel-national" value={f.phone} onChange={set('phone')} />
          <TextField label="E-mail (opcional)" type="email" autoComplete="email" value={f.email} onChange={set('email')} slotProps={{ htmlInput: { maxLength: 160 } }} />
          <TextField label="Observação (opcional)" value={f.message} onChange={set('message')} slotProps={{ htmlInput: { maxLength: 500 } }} />
        </Box>
        <Consent checked={consent} onChange={setConsent} />
        {error && <Alert severity="error">{error}</Alert>}
        <Box><Button type="submit" variant="contained" size="large" disabled={state === 'sending'}>{state === 'sending' ? 'Enviando' : 'Pedir visita'}</Button></Box>
      </Box>
    </Page>
  );
}
