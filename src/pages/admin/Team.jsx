import { useState } from 'react';
import { Box, Button, MenuItem, Skeleton, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Typography } from '@mui/material';
import { Confirm, Head, LoadError, useLoad } from './shared';
import { useSession } from '../../context/SessionContext';
import { useNotice } from '../../context/NoticeContext';
import { listStaff, removeStaff, saveStaff } from '../../services/data';

const BLANK = { uid: '', name: '', role: 'broker', creci: '', phone: '' };

export default function Team() {
  const { data, error, reload } = useLoad(listStaff);
  const { user, isAdmin } = useSession();
  const notify = useNotice();
  const [f, setF] = useState(null);
  const [ask, setAsk] = useState(null);
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }));
  const save = async (e) => { e.preventDefault(); const { uid, edit: _e, ...d } = f; try { await saveStaff(uid.trim(), { name: d.name.trim(), role: d.role, creci: d.creci || '', phone: d.phone || '' }); setF(null); await reload(); notify('Equipe atualizada.'); } catch { notify('A pessoa não foi salva. Confira o código de acesso.', 'error'); } };
  const remove = async (s) => { try { await removeStaff(s.id); await reload(); notify('Acesso retirado.'); } catch { notify('O acesso não foi retirado.', 'error'); } };
  if (error) return <LoadError retry={reload} />;
  return (
    <>
      <Head title="Equipe">{isAdmin && <Button variant="contained" onClick={() => setF(BLANK)}>Incluir pessoa</Button>}</Head>
      {f && (
        <Box component="form" onSubmit={save} sx={{ bgcolor: 'mist', p: 2.5, borderRadius: 1, mb: 3, display: 'grid', gap: 2, gridTemplateColumns: { sm: '1fr 1fr' }, maxWidth: 760, '& .MuiInputBase-root': { bgcolor: '#fff' } }}>
          {!f.edit && <Typography variant="body2" sx={{ gridColumn: '1 / -1' }}>A pessoa cria uma conta no site e envia a você o código de acesso que aparece no fim da página Minha conta.</Typography>}
          <TextField label="Código de acesso" required value={f.uid} onChange={set('uid')} disabled={f.edit} sx={{ gridColumn: '1 / -1' }} slotProps={{ htmlInput: { pattern: '[A-Za-z0-9\\-]{6,128}' } }} />
          <TextField label="Nome" required value={f.name} onChange={set('name')} slotProps={{ htmlInput: { maxLength: 120 } }} />
          <TextField select label="Função" value={f.role} onChange={set('role')} disabled={f.uid === user.uid}><MenuItem value="broker">Corretor</MenuItem><MenuItem value="admin">Administrador</MenuItem></TextField>
          <TextField label="CRECI" value={f.creci} onChange={set('creci')} /><TextField label="Telefone" value={f.phone} onChange={set('phone')} />
          <Box sx={{ gridColumn: '1 / -1' }}><Button type="submit" variant="contained">Salvar pessoa</Button><Button onClick={() => setF(null)} sx={{ ml: 1 }}>Voltar</Button></Box>
        </Box>
      )}
      {!data ? <Skeleton height={160} /> : (
        <TableContainer><Table><TableHead><TableRow><TableCell>Nome</TableCell><TableCell>Função</TableCell><TableCell>CRECI</TableCell><TableCell>Telefone</TableCell><TableCell /></TableRow></TableHead>
          <TableBody>{data.map((s) => <TableRow key={s.id}><TableCell sx={{ fontWeight: 600 }}>{s.name || s.id}{s.id === user.uid && ' (você)'}</TableCell><TableCell>{s.role === 'admin' ? 'Administrador' : 'Corretor'}</TableCell><TableCell>{s.creci || '—'}</TableCell><TableCell>{s.phone || '—'}</TableCell>
            <TableCell sx={{ whiteSpace: 'nowrap' }}>{isAdmin && <><Button size="small" onClick={() => setF({ ...BLANK, ...s, uid: s.id, edit: true })}>Editar</Button>{s.id !== user.uid && <Button size="small" color="error" onClick={() => setAsk({ title: `Retirar o acesso de ${s.name}?`, text: 'A pessoa deixa de entrar no painel. Os imóveis e leads dela continuam cadastrados.', action: 'Retirar acesso', run: () => remove(s) })}>Retirar acesso</Button>}</>}</TableCell></TableRow>)}</TableBody></Table></TableContainer>
      )}
      <Confirm ask={ask} onClose={() => setAsk(null)} />
    </>
  );
}
