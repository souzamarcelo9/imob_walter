import { useState } from 'react';
import { Alert, Box, Button, LinearProgress, TextField, Typography } from '@mui/material';
import { Confirm, Head } from './shared';
import { useCatalog } from '../../context/CatalogContext';
import { useSession } from '../../context/SessionContext';
import { useNotice } from '../../context/NoticeContext';
import { defaultBrand } from '../../config/brand';
import { importDemoProperties, removeDemoProperties, saveBrand } from '../../services/data';
import { demoProperties } from '../../data/demoProperties';
import { maskPhone, plural } from '../../lib/format';

const hex = (v) => /^#[0-9a-f]{6}$/i.test(v);

export default function Settings() {
  const { brand, properties, refresh } = useCatalog();
  const { user } = useSession();
  const notify = useNotice();
  const pick = (b) => Object.fromEntries(Object.keys(defaultBrand).map((k) => [k, b[k] ?? '']));
  const [f, setF] = useState(() => pick(brand));
  const [work, setWork] = useState(null);
  const [ask, setAsk] = useState(null);
  const demos = properties.filter((p) => p.demo).length;
  const t = (k, label, props = {}) => <TextField label={label} value={f[k]} onChange={(e) => setF((x) => ({ ...x, [k]: props.phone ? maskPhone(e.target.value) : e.target.value }))} {...{ ...props, phone: undefined }} />;
  const color = (k, label) => <Box sx={{ display: 'flex', gap: 1 }}><Box component="input" type="color" aria-label={`${label}, seletor`} value={hex(f[k]) ? f[k] : '#000000'} onChange={(e) => setF((x) => ({ ...x, [k]: e.target.value }))} sx={{ width: 48, height: 40, p: 0, border: 0, bgcolor: 'transparent' }} />{t(k, label, { error: !hex(f[k]), helperText: hex(f[k]) ? undefined : 'Use o formato #123C69' })}</Box>;
  const save = async (e) => { e.preventDefault(); if (!hex(f.primaryColor) || !hex(f.accentColor)) return; try { await saveBrand(f); await refresh(); notify('Configurações salvas.'); } catch (err) { console.error(err); notify('As configurações não foram salvas.', 'error'); } };
  const run = async (fn, done) => { setWork({ i: 0, n: 1 }); try { await fn((i, n) => setWork({ i, n })); await refresh(); notify(done); } catch (err) { console.error(err); notify('A operação parou no meio. Rode de novo para completar.', 'error'); await refresh(); } finally { setWork(null); } };
  const grid = { display: 'grid', gap: 2, gridTemplateColumns: { sm: '1fr 1fr' }, mb: 4 };
  return (
    <Box sx={{ maxWidth: 820 }}>
      <Head title="Configurações" />
      <Box component="form" onSubmit={save}>
        <Typography variant="h3" component="h2" sx={{ mb: 1.5 }}>Imobiliária</Typography>
        <Box sx={grid}>{t('name', 'Nome', { required: true, slotProps: { htmlInput: { maxLength: 80 } } })}{t('creci', 'CRECI')}{t('tagline', 'Frase de apresentação')}{t('city', 'Cidade principal')}<Box sx={{ gridColumn: '1 / -1' }}>{t('about', 'Texto do rodapé', { multiline: true, minRows: 2 })}</Box></Box>
        <Typography variant="h3" component="h2" sx={{ mb: 1.5 }}>Contato</Typography>
        <Box sx={grid}>{t('whatsapp', 'WhatsApp com DDD', { phone: true, helperText: 'Os botões de WhatsApp só aparecem com este campo preenchido' })}{t('phone', 'Telefone', { phone: true })}{t('email', 'E-mail', { type: 'email' })}{t('address', 'Endereço')}{t('hours', 'Horário de atendimento')}{t('instagram', 'Instagram')}{t('facebook', 'Facebook (endereço completo)')}</Box>
        <Typography variant="h3" component="h2" sx={{ mb: 1.5 }}>Aparência e simulador</Typography>
        <Box sx={grid}>{color('primaryColor', 'Cor principal')}{color('accentColor', 'Cor de destaque')}{t('heroImage', 'Foto da página inicial (https://)')}{t('annualRate', 'Juros do simulador (% ao ano)', { type: 'number', slotProps: { htmlInput: { step: 0.01, min: 0, max: 40 } } })}</Box>
        <Button type="submit" variant="contained">Salvar configurações</Button>
      </Box>
      <Box sx={{ borderTop: 1, borderColor: 'divider', mt: 5, pt: 3 }}>
        <Typography variant="h3" component="h2" sx={{ mb: 0.5 }}>Imóveis ilustrativos</Typography>
        <Typography color="text.secondary" sx={{ mb: 2, maxWidth: '65ch' }}>São {demoProperties.length} imóveis fictícios com fotos do Unsplash, para apresentar o site. Cada um traz o aviso "Imóvel ilustrativo". Remova antes de abrir o site ao público.</Typography>
        {demos > 0 && <Alert severity="info" sx={{ mb: 2 }}>{plural(demos, 'imóvel ilustrativo está', 'imóveis ilustrativos estão')} no ar.</Alert>}
        {work && <LinearProgress variant="determinate" value={(work.i / work.n) * 100} sx={{ mb: 2 }} />}
        <Button variant="outlined" disabled={Boolean(work)} onClick={() => run((p) => importDemoProperties(user, p), 'Imóveis ilustrativos carregados.')}>{demos ? 'Recarregar imóveis ilustrativos' : 'Carregar imóveis ilustrativos'}</Button>
        <Button color="error" disabled={Boolean(work) || !demos} sx={{ ml: 1 }} onClick={() => setAsk({ title: 'Remover os imóveis ilustrativos?', text: 'Só os imóveis de exemplo são apagados. Os que você cadastrou continuam.', action: 'Remover ilustrativos', run: () => run(removeDemoProperties, 'Imóveis ilustrativos removidos.') })}>Remover ilustrativos</Button>
      </Box>
      <Confirm ask={ask} onClose={() => setAsk(null)} />
    </Box>
  );
}
