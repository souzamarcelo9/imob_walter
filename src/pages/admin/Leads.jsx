import { useMemo, useState } from 'react';
import { Link as RouterLink, useSearchParams } from 'react-router-dom';
import { Box, Button, Drawer, IconButton, Link, MenuItem, Skeleton, TextField, Typography } from '@mui/material';
import Close from '@mui/icons-material/Close';
import WhatsApp from '@mui/icons-material/WhatsApp';
import { Confirm, Head, LoadError, useLoad } from './shared';
import { useSession } from '../../context/SessionContext';
import { useCatalog } from '../../context/CatalogContext';
import { useNotice } from '../../context/NoticeContext';
import { deleteLead, listLeads, listStaff, updateLead } from '../../services/data';
import { digits, LEAD_SOURCE, LEAD_STATUS, normalize, shortDateTime, whatsappUrl } from '../../lib/format';

const hasPhone = (l) => digits(l.phone).length >= 10;

function toCsv(list, team) {
  // Aspas em tudo; o apóstrofo evita que texto enviado por visitante vire fórmula no Excel.
  const cell = (v) => { const s = String(v ?? ''); return `"${(/^[=+\-@\t\r]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`; };
  const rows = [['Data', 'Nome', 'Telefone', 'E-mail', 'Origem', 'Etapa', 'Imóvel', 'Interesse', 'Mensagem', 'Corretor'], ...list.map((l) => [shortDateTime(l.createdAt), l.name, l.phone, l.email, LEAD_SOURCE[l.source], LEAD_STATUS[l.status], l.propertyTitle, l.interest, l.message, team[l.agentId] || ''])];
  return `\uFEFF${rows.map((r) => r.map(cell).join(';')).join('\r\n')}`;
}

export default function Leads() {
  const { data, error, reload, setData } = useLoad(async () => { const [leads, staff] = await Promise.all([listLeads(), listStaff()]); return { leads, staff }; });
  const { isAdmin, staff: me } = useSession();
  const { brand } = useCatalog();
  const notify = useNotice();
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState('');
  const [note, setNote] = useState('');
  const [drag, setDrag] = useState(null);
  const [over, setOver] = useState(null);
  const [ask, setAsk] = useState(null);
  const leads = data?.leads;
  const team = useMemo(() => Object.fromEntries((data?.staff || []).map((s) => [s.id, s.name])), [data]);
  const shown = useMemo(() => (leads || []).filter((l) => !q || normalize(`${l.name} ${l.email} ${l.phone} ${l.propertyTitle} ${l.interest}`).includes(normalize(q))), [leads, q]);
  const open = leads?.find((l) => l.id === params.get('id'));
  const close = () => { setParams({}, { replace: true }); setNote(''); };
  const patch = async (l, d) => {
    if (Object.entries(d).every(([k, v]) => l[k] === v)) return true;
    setData((x) => ({ ...x, leads: x.leads.map((y) => (y.id === l.id ? { ...y, ...d } : y)) }));
    try { await updateLead(l.id, d); return true; } catch { notify('A alteração não foi salva.', 'error'); reload(); return false; }
  };
  const addNote = async (e) => { e.preventDefault(); if (!note.trim()) return; const text = note.trim(); if (await patch(open, { notes: [...(open.notes || []), { at: Date.now(), by: me.name, text: text.slice(0, 1000) }] })) setNote(''); };
  const remove = async (l) => { try { await deleteLead(l.id); setData((x) => ({ ...x, leads: x.leads.filter((y) => y.id !== l.id) })); close(); notify('Lead excluído.'); } catch { notify('O lead não foi excluído.', 'error'); } };
  const download = () => { const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([toCsv(shown, team)], { type: 'text/csv;charset=utf-8' })), download: 'leads.csv' }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); };

  if (error) return <LoadError retry={reload} />;
  return (
    <>
      <Head title="Leads"><Button variant="outlined" onClick={download} disabled={!shown.length}>Baixar planilha</Button></Head>
      <TextField label="Buscar por nome, telefone ou imóvel" value={q} onChange={(e) => setQ(e.target.value)} sx={{ maxWidth: 360, mb: 2.5 }} />
      {!leads ? <Skeleton variant="rectangular" height={320} /> : (
        <Box sx={{ display: 'grid', gridAutoFlow: 'column', gridAutoColumns: 'minmax(210px, 1fr)', gap: 1.5, overflowX: 'auto', pb: 2 }}>
          {Object.entries(LEAD_STATUS).map(([k, t]) => { const col = shown.filter((l) => l.status === k); return (
            <Box key={k} component="section" aria-label={t} onDragOver={(e) => { e.preventDefault(); setOver(k); }} onDragLeave={() => setOver(null)} onDrop={() => { setOver(null); if (drag) patch(drag, { status: k }); setDrag(null); }}
              sx={{ bgcolor: 'mist', borderRadius: 1, p: 1, minHeight: 300, outline: over === k ? '2px dashed' : 'none', outlineColor: 'primary.main' }}>
              <Typography variant="body2" sx={{ fontWeight: 650, px: 0.5, mb: 1 }}>{t} <Typography component="span" variant="body2" color="text.secondary">{col.length}</Typography></Typography>
              {col.map((l) => (
                <Box key={l.id} component="button" type="button" draggable onDragStart={() => setDrag(l)} onDragEnd={() => setDrag(null)} onClick={() => setParams({ id: l.id }, { replace: true })}
                  sx={{ display: 'block', width: '100%', textAlign: 'left', bgcolor: '#fff', border: 1, borderColor: k === 'new' && Date.now() - l.createdAt > 864e5 ? 'error.main' : 'divider', borderRadius: '4px', p: 1.25, mb: 1, font: 'inherit', cursor: 'grab', color: 'text.primary' }}>
                  <Typography variant="body2" sx={{ fontWeight: 650 }}>{l.name}</Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{l.propertyTitle || l.interest || l.message || LEAD_SOURCE[l.source]}</Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.78rem', mt: 0.5 }}>{shortDateTime(l.createdAt)}</Typography>
                </Box>
              ))}
            </Box>); })}
        </Box>
      )}
      <Drawer anchor="right" open={Boolean(open)} onClose={close}>
        {open && (
          <Box sx={{ width: { xs: '100vw', sm: 420 }, p: 3, display: 'grid', gap: 2, alignContent: 'start' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}><Typography variant="h2">{open.name}</Typography><IconButton aria-label="Fechar" onClick={close}><Close /></IconButton></Box>
            <Box>{open.phone && <div><Link href={`tel:+55${digits(open.phone)}`}>{open.phone}</Link></div>}{open.email && <div><Link href={`mailto:${open.email}`}>{open.email}</Link></div>}<Typography variant="body2" color="text.secondary">{LEAD_SOURCE[open.source]}, {shortDateTime(open.createdAt)}</Typography></Box>
            {hasPhone(open) && <Button variant="contained" startIcon={<WhatsApp />} href={whatsappUrl(open.phone, `Olá, ${open.name.split(' ')[0]}! Aqui é ${me.name}, da ${brand.name}.${open.propertyTitle ? ` Vi seu interesse em "${open.propertyTitle}".` : ''}`)} target="_blank" rel="noopener" onClick={() => open.status === 'new' && patch(open, { status: 'contacted' })}>Responder no WhatsApp</Button>}
            {open.propertyId && <Link component={RouterLink} to={`/imovel/${open.propertyId}`}>{open.propertyTitle}</Link>}
            {open.interest && <Typography variant="body2"><b>Interesse:</b> {open.interest}</Typography>}
            {open.message && <Typography sx={{ whiteSpace: 'pre-line', bgcolor: 'mist', p: 1.5, borderRadius: 1, overflowWrap: 'anywhere' }}>{open.message}</Typography>}
            <TextField select label="Etapa" value={open.status} onChange={(e) => patch(open, { status: e.target.value })}>{Object.entries(LEAD_STATUS).map(([k, t]) => <MenuItem key={k} value={k}>{t}</MenuItem>)}</TextField>
            <TextField select label="Corretor" value={team[open.agentId] ? open.agentId : ''} onChange={(e) => patch(open, { agentId: e.target.value })}><MenuItem value="">Sem corretor</MenuItem>{data.staff.map((s) => <MenuItem key={s.id} value={s.id}>{s.name}</MenuItem>)}</TextField>
            <Box><Typography variant="h3" sx={{ mb: 1 }}>Histórico</Typography>{(open.notes || []).map((n) => <Box key={n.at} sx={{ mb: 1 }}><Typography variant="body2" sx={{ overflowWrap: 'anywhere' }}>{n.text}</Typography><Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.78rem' }}>{n.by}, {shortDateTime(n.at)}</Typography></Box>)}
              <Box component="form" onSubmit={addNote} sx={{ display: 'flex', gap: 1 }}><TextField label="Nova anotação" value={note} onChange={(e) => setNote(e.target.value)} /><Button type="submit" disabled={!note.trim()}>Anotar</Button></Box></Box>
            {isAdmin && <Box><Button color="error" onClick={() => setAsk({ title: 'Excluir este lead?', text: `Os dados de ${open.name} são apagados. Use quando a pessoa pedir a exclusão pela LGPD.`, action: 'Excluir lead', run: () => remove(open) })}>Excluir lead</Button></Box>}
          </Box>
        )}
      </Drawer>
      <Confirm ask={ask} onClose={() => setAsk(null)} />
    </>
  );
}
