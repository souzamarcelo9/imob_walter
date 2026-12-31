import { useEffect, useRef, useState } from 'react';
import { Link as RouterLink, useNavigate, useParams } from 'react-router-dom';
import { Alert, Box, Button, Checkbox, FormControlLabel, IconButton, LinearProgress, MenuItem, Skeleton, TextField, Typography } from '@mui/material';
import ArrowBack from '@mui/icons-material/ArrowBack';
import ArrowForward from '@mui/icons-material/ArrowForward';
import DeleteOutline from '@mui/icons-material/DeleteOutlined';
import { Head, LoadError } from './shared';
import Photo from '../../components/Photo';
import { useSession } from '../../context/SessionContext';
import { useCatalog } from '../../context/CatalogContext';
import { useNotice } from '../../context/NoticeContext';
import { getPrivate, getProperty, listStaff, newPropertyId, saveProperty } from '../../services/data';
import { uploadPhoto } from '../../services/upload';
import { AMENITIES, maskPhone, STATUS, TYPES } from '../../lib/format';

const BLANK = { title: '', description: '', code: '', type: 'apartment', status: 'for_sale', price: '', condominiumFee: '', iptu: '', neighborhood: '', city: '', state: 'ES', area: '', bedrooms: '', suites: '', bathrooms: '', parkingSpots: '', yearBuilt: '', lat: '', lng: '', images: [], video: '', virtualTour: '', featured: false, published: true };
const OWNER = { ownerName: '', ownerPhone: '', address: '', commission: '', notes: '' };
const Group = ({ title, hint, children }) => <Box component="fieldset" sx={{ border: 0, borderTop: 1, borderColor: 'divider', p: 0, m: 0, pt: 2.5, mb: 3.5 }}><Typography component="legend" variant="h3" sx={{ float: 'left', width: '100%', mb: hint ? 0.25 : 1.5, p: 0 }}>{title}</Typography><Box sx={{ clear: 'both' }}>{hint && <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>{hint}</Typography>}{children}</Box></Box>;
const grid = { display: 'grid', gap: 2, gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))' };

export default function PropertyForm() {
  const { id: routeId } = useParams();
  const isNew = !routeId;
  const [id] = useState(() => routeId || newPropertyId());
  const { user, staff, isAdmin } = useSession();
  const { brand, refresh } = useCatalog();
  const notify = useNotice();
  const navigate = useNavigate();
  const [f, setF] = useState(isNew ? { ...BLANK, city: brand.city || '', agentId: user.uid } : null);
  const [owner, setOwner] = useState(OWNER);
  const [team, setTeam] = useState([]);
  const [previous, setPrevious] = useState(null);
  const [status, setStatus] = useState('ready');
  const [upload, setUpload] = useState(null);
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');
  const file = useRef(null);

  const load = async () => {
    if (isNew) return;
    setStatus('loading');
    try {
      const [p, o] = await Promise.all([getProperty(routeId), getPrivate(routeId)]);
      if (!p) { setStatus('missing'); return; }
      setPrevious(p);
      setF({ ...BLANK, ...Object.fromEntries(Object.entries(p).map(([k, v]) => [k, v === 0 || v === null ? '' : v])), price: p.price });
      if (o) { const { id: _i, ...rest } = o; setOwner({ ...OWNER, ...rest }); }
      setStatus('ready');
    } catch (e) { console.error(e); setStatus('error'); }
  };
  useEffect(() => { load(); listStaff().then(setTeam).catch(() => {}); }, [routeId]); // eslint-disable-line react-hooks/exhaustive-deps

  if (status === 'error') return <LoadError retry={load} />;
  if (status === 'missing') return <Alert severity="warning">Este imóvel não existe mais.</Alert>;
  if (!f) return <Skeleton variant="rectangular" height={400} />;
  if (!isAdmin && f.agentId !== user.uid) return <Alert severity="warning">Só o corretor responsável ou um administrador edita este imóvel.</Alert>;

  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }));
  const setO = (k) => (e) => setOwner((x) => ({ ...x, [k]: e.target.value }));
  const field = (k, label, props = {}) => <TextField label={label} value={f[k]} onChange={set(k)} {...props} />;
  const num = (k, label, props = {}) => field(k, label, { type: 'number', slotProps: { htmlInput: { min: 0, step: 'any' } }, ...props });
  const setImages = (fn) => setF((x) => ({ ...x, images: fn(x.images).slice(0, 40) }));
  const move = (i, d) => setImages((l) => { const a = [...l]; [a[i], a[i + d]] = [a[i + d], a[i]]; return a; });
  const addUrl = () => {
    if (!/^https:\/\/\S+\.\S+/.test(url)) { notify('Cole um endereço de imagem que comece com https://', 'error'); return; }
    setImages((l) => (l.includes(url) ? l : [...l, url])); setUrl('');
  };
  const send = async (files) => {
    const list = [...files].filter((x) => x.type.startsWith('image/'));
    for (let i = 0; i < list.length; i += 1) {
      setUpload({ i: i + 1, n: list.length });
      try { const u = await uploadPhoto(id, list[i]); setImages((l) => [...l, u]); } catch (e) { console.error(e); notify(e.code === 'storage/unauthorized' ? 'Envio negado. Publique o trecho de regras do Storage descrito no LEIA-ME.' : `A foto "${list[i].name}" não foi enviada.`, 'error'); break; }
    }
    setUpload(null); if (file.current) file.current.value = '';
  };
  const save = async (e) => {
    e.preventDefault(); setError('');
    const price = Number(f.price);
    if (!(price >= 0)) { setError('Informe o preço.'); return; }
    if (Number(f.suites) > Number(f.bedrooms)) { setError('O número de suítes não pode passar o de quartos.'); return; }
    if (f.published && !f.images.length) { setError('Inclua ao menos uma foto para colocar o imóvel no ar, ou salve como rascunho.'); return; }
    setStatus('saving');
    const agent = team.find((t) => t.id === f.agentId) || (f.agentId === user.uid ? staff : null);
    try {
      await saveProperty({ id, isNew, previous, owner, form: { ...f, agentName: agent?.name || '', agentCreci: agent?.creci || '' } });
      await refresh(); notify(isNew ? 'Imóvel cadastrado.' : 'Imóvel salvo.'); navigate('/painel/imoveis');
    } catch (err) { console.error(err); setStatus('ready'); setError('O imóvel não foi salvo. Confira a conexão e os campos obrigatórios.'); }
  };

  return (
    <Box component="form" onSubmit={save} sx={{ maxWidth: 880 }}>
      <Head title={isNew ? 'Cadastrar imóvel' : 'Editar imóvel'}>{!isNew && <Button component={RouterLink} to={`/imovel/${id}`}>Ver no site</Button>}</Head>
      <Group title="Anúncio">
        <Box sx={{ display: 'grid', gap: 2 }}>
          {field('title', 'Título', { required: true, slotProps: { htmlInput: { minLength: 3, maxLength: 160 } } })}
          {field('description', 'Descrição', { multiline: true, minRows: 4, slotProps: { htmlInput: { maxLength: 8000 } } })}
          <Box sx={grid}>
            <TextField select label="Tipo" value={f.type} onChange={set('type')}>{Object.entries(TYPES).map(([k, t]) => <MenuItem key={k} value={k}>{t}</MenuItem>)}</TextField>
            <TextField select label="Situação" value={f.status} onChange={set('status')}>{Object.entries(STATUS).map(([k, t]) => <MenuItem key={k} value={k}>{t}</MenuItem>)}</TextField>
            {field('code', 'Código interno', { slotProps: { htmlInput: { maxLength: 20 } } })}
            {isAdmin && <TextField select label="Corretor responsável" value={team.some((t) => t.id === f.agentId) ? f.agentId : ''} onChange={set('agentId')}>{team.map((t) => <MenuItem key={t.id} value={t.id}>{t.name}</MenuItem>)}</TextField>}
          </Box>
        </Box>
      </Group>
      <Group title="Valores"><Box sx={grid}>{num('price', f.status === 'for_rent' || f.status === 'rented' ? 'Aluguel por mês (R$)' : 'Preço (R$)', { required: true })}{num('condominiumFee', 'Condomínio por mês (R$)')}{num('iptu', 'IPTU por ano (R$)')}</Box></Group>
      <Group title="Características">
        <Box sx={grid}>{num('area', 'Área (m²)', { required: true })}{num('bedrooms', 'Quartos')}{num('suites', 'Suítes')}{num('bathrooms', 'Banheiros')}{num('parkingSpots', 'Vagas')}{num('yearBuilt', 'Ano de construção')}</Box>
        <Box sx={{ mt: 1.5, display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))' }}>{Object.entries(AMENITIES).map(([k, t]) => <FormControlLabel key={k} control={<Checkbox size="small" checked={Boolean(f[k])} onChange={(e) => setF((x) => ({ ...x, [k]: e.target.checked }))} />} label={t} />)}</Box>
      </Group>
      <Group title="Localização pública" hint="O mapa do site mostra só uma área aproximada. No Google Maps, clique com o botão direito no local para copiar latitude e longitude.">
        <Box sx={grid}>{field('neighborhood', 'Bairro', { required: true })}{field('city', 'Cidade', { required: true })}{field('state', 'UF', { required: true, slotProps: { htmlInput: { maxLength: 2 } } })}{field('lat', 'Latitude', { type: 'number', slotProps: { htmlInput: { step: 'any', min: -90, max: 90 } } })}{field('lng', 'Longitude', { type: 'number', slotProps: { htmlInput: { step: 'any', min: -180, max: 180 } } })}</Box>
      </Group>
      <Group title="Fotos" hint="A primeira é a capa. As fotos são reduzidas antes do envio.">
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 1.5, mb: 2 }}>
          {f.images.map((src, i) => (
            <Box key={src}>
              <Photo src={src} alt={`Foto ${i + 1}`} w={300} sx={{ borderRadius: '3px' }} />
              <Box sx={{ display: 'flex', alignItems: 'center' }}><IconButton size="small" disabled={!i} aria-label={`Mover foto ${i + 1} para antes`} onClick={() => move(i, -1)}><ArrowBack fontSize="small" /></IconButton><IconButton size="small" disabled={i === f.images.length - 1} aria-label={`Mover foto ${i + 1} para depois`} onClick={() => move(i, 1)}><ArrowForward fontSize="small" /></IconButton><Typography variant="body2" sx={{ flex: 1, textAlign: 'center' }}>{i ? '' : 'Capa'}</Typography><IconButton size="small" aria-label={`Remover foto ${i + 1}`} onClick={() => setImages((l) => l.filter((x) => x !== src))}><DeleteOutline fontSize="small" /></IconButton></Box>
            </Box>
          ))}
        </Box>
        {upload && <Box sx={{ mb: 2 }}><Typography variant="body2">Enviando foto {upload.i} de {upload.n}</Typography><LinearProgress /></Box>}
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'center' }}>
          <Button component="label" variant="outlined" disabled={Boolean(upload)}>Enviar fotos<input ref={file} type="file" hidden multiple accept="image/*" onChange={(e) => send(e.target.files)} /></Button>
          <TextField label="Ou cole o endereço de uma imagem" value={url} onChange={(e) => setUrl(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addUrl(); } }} sx={{ flex: '1 1 260px', width: 'auto' }} /><Button onClick={addUrl} disabled={!url}>Incluir</Button>
        </Box>
        <Box sx={{ ...grid, mt: 2 }}>{field('virtualTour', 'Tour virtual (Matterport, Kuula)')}{field('video', 'Vídeo (YouTube, Vimeo)')}</Box>
      </Group>
      <Group title="Só para a equipe" hint="Nunca aparece no site.">
        <Box sx={grid}><TextField label="Proprietário" value={owner.ownerName} onChange={setO('ownerName')} /><TextField label="Telefone do proprietário" value={owner.ownerPhone} onChange={(e) => setOwner((x) => ({ ...x, ownerPhone: maskPhone(e.target.value) }))} /><TextField label="Comissão" value={owner.commission} onChange={setO('commission')} /></Box>
        <Box sx={{ display: 'grid', gap: 2, mt: 2 }}><TextField label="Endereço completo" value={owner.address} onChange={setO('address')} /><TextField label="Anotações" multiline minRows={2} value={owner.notes} onChange={setO('notes')} /></Box>
      </Group>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      <Box sx={{ position: 'sticky', bottom: 0, zIndex: 5, bgcolor: '#fff', borderTop: 1, borderColor: 'divider', py: 1.5, display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
        <Button type="submit" variant="contained" disabled={status === 'saving' || Boolean(upload)}>{status === 'saving' ? 'Salvando' : 'Salvar imóvel'}</Button>
        <FormControlLabel control={<Checkbox checked={f.published} onChange={(e) => setF((x) => ({ ...x, published: e.target.checked }))} />} label="No ar" />
        <FormControlLabel control={<Checkbox checked={Boolean(f.featured)} onChange={(e) => setF((x) => ({ ...x, featured: e.target.checked }))} />} label="Destaque na página inicial" />
      </Box>
    </Box>
  );
}
