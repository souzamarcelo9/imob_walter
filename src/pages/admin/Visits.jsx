import { useMemo, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Box, Button, Chip, Link, Skeleton, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import { Head, LoadError, useLoad } from './shared';
import { useSession } from '../../context/SessionContext';
import { useCatalog } from '../../context/CatalogContext';
import { useNotice } from '../../context/NoticeContext';
import { listVisits, setVisitStatus } from '../../services/data';
import { longDay, toDay, VISIT_STATUS, whatsappUrl } from '../../lib/format';

const COLOR = { pending: 'warning', confirmed: 'success', done: 'default', cancelled: 'default' };

export default function Visits() {
  const { data, error, reload, setData } = useLoad(listVisits);
  const { user } = useSession();
  const { brand } = useCatalog();
  const notify = useNotice();
  const [when, setWhen] = useState('next');
  const [mine, setMine] = useState('all');
  const today = toDay(new Date());
  const days = useMemo(() => {
    const list = (data || []).filter((v) => (when === 'next' ? v.date >= today : v.date < today) && (mine === 'all' || v.agentId === user.uid));
    const g = {}; (when === 'next' ? list : list.reverse()).forEach((v) => { (g[v.date] ||= []).push(v); });
    return Object.entries(g);
  }, [data, when, mine, today, user]);
  const change = async (v, status) => { try { await setVisitStatus(v, status); setData((l) => l.map((x) => (x.id === v.id ? { ...x, status } : x))); notify(status === 'cancelled' ? 'Visita cancelada e horário liberado.' : `Visita ${VISIT_STATUS[status].toLowerCase()}.`); } catch { notify('A visita não foi alterada.', 'error'); } };
  if (error) return <LoadError retry={reload} />;
  return (
    <>
      <Head title="Visitas">
        <ToggleButtonGroup exclusive size="small" value={mine} onChange={(_, v) => v && setMine(v)} aria-label="De quem"><ToggleButton value="all">Todas</ToggleButton><ToggleButton value="mine">Minhas</ToggleButton></ToggleButtonGroup>
        <ToggleButtonGroup exclusive size="small" value={when} onChange={(_, v) => v && setWhen(v)} aria-label="Período"><ToggleButton value="next">Próximas</ToggleButton><ToggleButton value="past">Anteriores</ToggleButton></ToggleButtonGroup>
      </Head>
      {!data ? <Skeleton variant="rectangular" height={240} /> : !days.length ? <Typography color="text.secondary">{when === 'next' ? 'As visitas pedidas pelo site aparecem aqui.' : 'Nenhuma visita anterior.'}</Typography> : days.map(([d, list]) => (
        <Box key={d} component="section" sx={{ mb: 4 }}>
          <Typography variant="h3" component="h2" sx={{ '&::first-letter': { textTransform: 'uppercase' } }}>{longDay(d)}</Typography>
          {list.map((v) => (
            <Box key={v.id} sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, alignItems: 'center', py: 1.5, borderBottom: 1, borderColor: 'divider', opacity: v.status === 'cancelled' ? 0.6 : 1 }}>
              <Typography sx={{ fontWeight: 680, width: 56 }}>{v.time}</Typography>
              <Box sx={{ flex: '1 1 240px', minWidth: 0 }}><Link component={RouterLink} to={`/imovel/${v.propertyId}`} sx={{ fontWeight: 600 }}>{v.propertyTitle}</Link><Typography variant="body2" color="text.secondary">{v.name}, {v.phone}, {v.mode === 'video' ? 'por vídeo' : 'no local'}{v.message && `. ${v.message}`}</Typography></Box>
              <Chip size="small" label={VISIT_STATUS[v.status]} color={COLOR[v.status]} variant={v.status === 'cancelled' ? 'outlined' : 'filled'} />
              {v.status === 'pending' && <Button size="small" variant="contained" onClick={() => change(v, 'confirmed')}>Confirmar</Button>}
              {v.status === 'confirmed' && <Button size="small" variant="outlined" onClick={() => change(v, 'done')}>Marcar como realizada</Button>}
              {['pending', 'confirmed'].includes(v.status) && <><Button size="small" href={whatsappUrl(v.phone, `Olá, ${v.name.split(' ')[0]}! Aqui é da ${brand.name}. Sobre a visita ao imóvel "${v.propertyTitle}", ${longDay(v.date)} às ${v.time}:`)} target="_blank" rel="noopener">WhatsApp</Button><Button size="small" color="error" onClick={() => change(v, 'cancelled')}>Cancelar</Button></>}
            </Box>
          ))}
        </Box>
      ))}
    </>
  );
}
