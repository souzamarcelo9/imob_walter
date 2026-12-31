import { useMemo, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Box, Button, IconButton, Link, MenuItem, Skeleton, Switch, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Typography } from '@mui/material';
import DeleteOutline from '@mui/icons-material/DeleteOutlined';
import StarBorder from '@mui/icons-material/StarBorder';
import Star from '@mui/icons-material/Star';
import { Confirm, Head, LoadError, useLoad } from './shared';
import Photo from '../../components/Photo';
import { useSession } from '../../context/SessionContext';
import { useCatalog } from '../../context/CatalogContext';
import { useNotice } from '../../context/NoticeContext';
import { deleteProperty, listAllProperties, patchProperty } from '../../services/data';
import { normalize, plural, priceLabel, STATUS, TYPES } from '../../lib/format';

export default function Properties() {
  const { data, error, reload, setData } = useLoad(listAllProperties);
  const { user, isAdmin } = useSession();
  const { refresh } = useCatalog();
  const notify = useNotice();
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [ask, setAsk] = useState(null);
  const list = useMemo(() => (data || []).filter((p) => (!status || (status === 'draft' ? !p.published : p.status === status)) && (!q || normalize(`${p.title} ${p.neighborhood} ${p.city} ${p.code}`).includes(normalize(q)))), [data, q, status]);
  const can = (p) => isAdmin || p.agentId === user.uid;
  const patch = async (p, d) => {
    setData((l) => l.map((x) => (x.id === p.id ? { ...x, ...d } : x)));
    try { await patchProperty(p.id, d); refresh(); } catch { notify('A alteração não foi salva.', 'error'); reload(); }
  };
  const remove = async (p) => { try { await deleteProperty(p.id); setData((l) => l.filter((x) => x.id !== p.id)); refresh(); notify('Imóvel excluído.'); } catch { notify('O imóvel não foi excluído.', 'error'); } };
  if (error) return <LoadError retry={reload} />;
  return (
    <>
      <Head title="Imóveis"><Button component={RouterLink} to="/painel/imoveis/novo" variant="contained">Cadastrar imóvel</Button></Head>
      <Box sx={{ display: 'flex', gap: 1.5, mb: 2, flexWrap: 'wrap' }}>
        <TextField label="Buscar por título, bairro ou código" value={q} onChange={(e) => setQ(e.target.value)} sx={{ maxWidth: 360 }} />
        <TextField select label="Situação" value={status} onChange={(e) => setStatus(e.target.value)} sx={{ maxWidth: 180 }}><MenuItem value="">Todas</MenuItem>{Object.entries(STATUS).map(([k, t]) => <MenuItem key={k} value={k}>{t}</MenuItem>)}<MenuItem value="draft">Rascunho</MenuItem></TextField>
      </Box>
      {!data ? <Skeleton variant="rectangular" height={300} /> : !data.length ? <Typography color="text.secondary">Cadastre o primeiro imóvel{isAdmin && <> ou carregue os exemplos em <Link component={RouterLink} to="/painel/configuracoes">Configurações</Link></>}.</Typography> : (
        <>
          <Typography variant="body2" color="text.secondary">{plural(list.length, 'imóvel', 'imóveis')}</Typography>
          <TableContainer><Table size="small" sx={{ minWidth: 760 }}>
            <TableHead><TableRow><TableCell>Imóvel</TableCell><TableCell>Preço</TableCell><TableCell>Situação</TableCell><TableCell>No ar</TableCell><TableCell>Destaque</TableCell><TableCell /></TableRow></TableHead>
            <TableBody>{list.map((p) => (
              <TableRow key={p.id} hover>
                <TableCell><Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}><Photo src={p.images?.[0]} alt="" w={120} sx={{ width: 60, flex: 'none', borderRadius: '3px' }} /><Box><Link component={RouterLink} to={can(p) ? `/painel/imoveis/${p.id}` : `/imovel/${p.id}`} sx={{ fontWeight: 600 }}>{p.title}</Link><Typography variant="body2" color="text.secondary">{p.code && `${p.code}, `}{TYPES[p.type]}, {p.neighborhood}</Typography></Box></Box></TableCell>
                <TableCell sx={{ whiteSpace: 'nowrap' }}>{priceLabel(p)}</TableCell><TableCell>{STATUS[p.status]}</TableCell>
                <TableCell><Switch checked={p.published} disabled={!can(p)} onChange={(e) => patch(p, { published: e.target.checked })} slotProps={{ input: { 'aria-label': `No ar: ${p.title}` } }} /></TableCell>
                <TableCell><IconButton disabled={!can(p)} aria-pressed={Boolean(p.featured)} aria-label={`Destaque: ${p.title}`} onClick={() => patch(p, { featured: !p.featured })}>{p.featured ? <Star color="secondary" /> : <StarBorder />}</IconButton></TableCell>
                <TableCell>{isAdmin && <IconButton aria-label={`Excluir ${p.title}`} onClick={() => setAsk({ title: 'Excluir este imóvel?', text: `"${p.title}" sai do site e os dados do proprietário são apagados. Para só tirar do ar, use a chave "No ar".`, action: 'Excluir imóvel', run: () => remove(p) })}><DeleteOutline /></IconButton>}</TableCell>
              </TableRow>))}</TableBody>
          </Table></TableContainer>
        </>
      )}
      <Confirm ask={ask} onClose={() => setAsk(null)} />
    </>
  );
}
