import { useEffect, useMemo, useState } from 'react';
import { Link as RouterLink, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Alert, Box, Button, Chip, Divider, IconButton, Link, Skeleton, TextField, Typography } from '@mui/material';
import DeleteOutline from '@mui/icons-material/DeleteOutlined';
import Page from '../components/Page';
import { authMessage, useSession } from '../context/SessionContext';
import { useCatalog } from '../context/CatalogContext';
import { useNotice } from '../context/NoticeContext';
import { listMyVisits, setVisitStatus } from '../services/data';
import { applyFilters, filtersFromParams } from '../lib/search';
import { longDay, maskPhone, plural, toDay, VISIT_STATUS } from '../lib/format';
import { isDemo } from '../config/firebase';

export function Login({ signup: isSignup }) {
  const s = useSession();
  const notify = useNotice();
  const navigate = useNavigate();
  const { state } = useLocation();
  const [f, setF] = useState({ name: '', email: '', phone: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: k === 'phone' ? maskPhone(e.target.value) : e.target.value }));
  if (s.ready && s.user) return <Navigate to={state?.from || (s.isStaff ? '/painel' : '/minha-conta')} replace />;
  const run = async (fn) => { setError(''); setBusy(true); try { await fn(); } catch (e) { if (e.code !== 'auth/popup-closed-by-user' && e.code !== 'auth/cancelled-popup-request') setError(authMessage(e)); } finally { setBusy(false); } };
  const reset = () => (f.email ? run(async () => { await s.reset(f.email); notify('Se houver conta com esse e-mail, você receberá o link para trocar a senha.'); }) : setError('Digite seu e-mail e toque de novo em "Esqueci a senha".'));
  return (
    <Page title={isSignup ? 'Criar conta' : 'Entrar'} width="xs">
      <Box component="form" onSubmit={(e) => { e.preventDefault(); run(() => (isSignup ? s.signup(f) : s.login(f.email, f.password))); }} sx={{ display: 'grid', gap: 2 }}>
        {isSignup && <TextField label="Nome" required autoComplete="name" value={f.name} onChange={set('name')} />}
        <TextField label="E-mail" type="email" required autoComplete="email" value={f.email} onChange={set('email')} />
        {isSignup && <TextField label="Telefone com DDD (opcional)" type="tel" autoComplete="tel-national" value={f.phone} onChange={set('phone')} />}
        <TextField label="Senha" type="password" required autoComplete={isSignup ? 'new-password' : 'current-password'} value={f.password} onChange={set('password')} slotProps={{ htmlInput: { minLength: 6 } }} helperText={isSignup ? 'Pelo menos 6 caracteres' : undefined} />
        {error && <Alert severity="error">{error}</Alert>}
        <Button type="submit" variant="contained" size="large" disabled={busy}>{isSignup ? 'Criar conta' : 'Entrar'}</Button>
        <Button variant="outlined" onClick={() => run(s.google)} disabled={busy}>Continuar com o Google</Button>
        {isDemo && !isSignup && <Button color="secondary" variant="contained" onClick={() => { s.loginDemoAdmin(); navigate('/painel'); }}>Abrir o painel de teste</Button>}
      </Box>
      <Box sx={{ mt: 3, display: 'flex', justifyContent: 'space-between' }}>
        {isSignup ? <span>Já tem conta? <Link component={RouterLink} to="/entrar" state={state}>Entre</Link></span> : <><span>Primeira vez? <Link component={RouterLink} to="/cadastro" state={state}>Crie sua conta</Link></span><Link component="button" type="button" onClick={reset}>Esqueci a senha</Link></>}
      </Box>
    </Page>
  );
}

export function Account() {
  const { user, client, ready, isStaff, patchClient, removeSearch } = useSession();
  const { active } = useCatalog();
  const notify = useNotice();
  const [visits, setVisits] = useState(null);
  const [f, setF] = useState(null);
  const uid = user?.uid;
  useEffect(() => { if (uid) listMyVisits(uid).then(setVisits).catch(() => setVisits([])); }, [uid]);
  const searches = useMemo(() => (client?.savedSearches || []).map((s) => { const r = applyFilters(active, filtersFromParams(new URLSearchParams(s.query))); return { ...s, total: r.length, fresh: r.filter((p) => p.createdAt > s.seenAt).length }; }), [client, active]);
  if (!ready) return <Page title="Minha conta"><Skeleton height={200} /></Page>;
  if (!user) return <Navigate to="/entrar" state={{ from: '/minha-conta' }} replace />;
  const form = f || { name: client?.name || user.name || '', phone: client?.phone || '' };
  const save = async (e) => { e.preventDefault(); try { await patchClient({ name: form.name, phone: form.phone, email: user.email }); setF(null); notify('Dados salvos.'); } catch { notify('Os dados não foram salvos. Tente de novo.', 'error'); } };
  const cancel = async (v) => { try { await setVisitStatus(v, 'cancelled'); setVisits((l) => l.map((x) => (x.id === v.id ? { ...x, status: 'cancelled' } : x))); notify('Visita cancelada.'); } catch { notify('A visita não foi cancelada. Tente de novo.', 'error'); } };
  const today = toDay(new Date());
  const seen = (s) => patchClient({ savedSearches: client.savedSearches.map((x) => (x.query === s.query ? { ...x, seenAt: Date.now() } : x)) }).catch(() => {});
  return (
    <Page title="Minha conta">
      {isStaff && <Alert severity="info" sx={{ mb: 4 }} action={<Button color="inherit" component={RouterLink} to="/painel">Abrir painel</Button>}>Você faz parte da equipe.</Alert>}
      <Typography variant="h2" sx={{ mb: 1.5 }}>Visitas</Typography>
      {visits === null ? <Skeleton height={80} /> : !visits.length ? <Typography color="text.secondary">As visitas que você pedir aparecem aqui.</Typography> : visits.map((v) => (
        <Box key={v.id} sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap', py: 1.5, borderBottom: 1, borderColor: 'divider' }}>
          <Box sx={{ flex: 1, minWidth: 220 }}><Link component={RouterLink} to={`/imovel/${v.propertyId}`} sx={{ fontWeight: 600 }}>{v.propertyTitle}</Link><Typography variant="body2">{longDay(v.date)} às {v.time}, {v.mode === 'video' ? 'por vídeo' : 'no local'}</Typography></Box>
          <Chip size="small" label={VISIT_STATUS[v.status]} color={v.status === 'confirmed' ? 'success' : 'default'} />
          {['pending', 'confirmed'].includes(v.status) && v.date >= today && <Button size="small" onClick={() => cancel(v)}>Cancelar visita</Button>}
        </Box>
      ))}
      <Typography variant="h2" sx={{ mt: 5, mb: 1.5 }}>Buscas salvas</Typography>
      {!searches.length ? <Typography color="text.secondary">Na lista de imóveis, use Salvar busca para acompanhar o que entra de novo.</Typography> : searches.map((s) => (
        <Box key={s.query} sx={{ display: 'flex', gap: 2, alignItems: 'center', py: 1, borderBottom: 1, borderColor: 'divider' }}>
          <Box sx={{ flex: 1 }}><Link component={RouterLink} to={`/imoveis?${s.query}`} onClick={() => seen(s)} sx={{ fontWeight: 600 }}>{s.label}</Link><Typography variant="body2" color="text.secondary">{plural(s.total, 'imóvel', 'imóveis')}</Typography></Box>
          {s.fresh > 0 && <Chip size="small" color="secondary" label={plural(s.fresh, 'novo', 'novos')} />}
          <IconButton aria-label={`Apagar busca ${s.label}`} onClick={() => removeSearch(s.query)}><DeleteOutline /></IconButton>
        </Box>
      ))}
      <Typography variant="h2" sx={{ mt: 5, mb: 1.5 }}>Seus dados</Typography>
      <Box component="form" onSubmit={save} sx={{ display: 'grid', gap: 2, maxWidth: 420 }}>
        <TextField label="Nome" required value={form.name} onChange={(e) => setF({ ...form, name: e.target.value })} slotProps={{ htmlInput: { maxLength: 120 } }} />
        <TextField label="Telefone" type="tel" value={form.phone} onChange={(e) => setF({ ...form, phone: maskPhone(e.target.value) })} />
        <TextField label="E-mail" value={user.email || ''} disabled />
        <Box><Button type="submit" variant="contained" disabled={!f}>Salvar dados</Button></Box>
      </Box>
      <Divider sx={{ my: 4 }} />
      <Typography variant="body2" color="text.secondary">Código de acesso, para a imobiliária incluir você na equipe: <code>{user.uid}</code></Typography>
    </Page>
  );
}
