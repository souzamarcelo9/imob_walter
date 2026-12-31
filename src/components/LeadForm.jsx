import { useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Alert, Box, Button, Checkbox, FormControlLabel, Link, TextField, Typography } from '@mui/material';
import { createLead } from '../services/data';
import { digits, maskPhone } from '../lib/format';
import { useSession } from '../context/SessionContext';

export function Consent({ checked, onChange, dense }) {
  return (
    <FormControlLabel required={false} sx={{ alignItems: 'flex-start', mr: 0 }} control={<Checkbox required size="small" checked={checked} onChange={(e) => onChange(e.target.checked)} sx={{ pt: 0.25 }} />}
      label={<Typography variant="body2" color="text.secondary">Autorizo o contato sobre este assunto, conforme a <Link component={RouterLink} to="/privacidade" target="_blank">{dense ? 'privacidade' : 'política de privacidade'}</Link>.</Typography>} />
  );
}

export default function LeadForm({ source, property, interest, defaultMessage = '', messageLabel = 'Mensagem', submit = 'Enviar mensagem', dense, extra, onSent }) {
  const { user, client } = useSession();
  const [f, setF] = useState({ name: client?.name || user?.name || '', email: user?.email || '', phone: client?.phone || '', message: defaultMessage, site: '' });
  const [consent, setConsent] = useState(false);
  const [state, setState] = useState('idle');
  const [phoneError, setPhoneError] = useState('');
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: k === 'phone' ? maskPhone(e.target.value) : e.target.value }));

  const send = async (e) => {
    e.preventDefault();
    if (digits(f.phone).length < 10) { setPhoneError('Digite o DDD e o número completo.'); return; }
    if (f.site) { setState('sent'); return; } // campo invisível: só robô preenche
    setState('sending');
    try {
      await createLead({ ...f, source, property, interest: typeof interest === 'function' ? interest() : interest });
      setState('sent'); onSent?.(f);
    } catch (err) { console.error(err); setState('error'); }
  };

  if (state === 'sent') return <Alert severity="success">Recebemos seu contato. Um corretor responde pelo telefone {f.phone}.</Alert>;
  return (
    <Box component="form" onSubmit={send} sx={{ display: 'grid', gap: 1.5 }}>
      {extra}
      <TextField label="Nome" required autoComplete="name" value={f.name} onChange={set('name')} slotProps={{ htmlInput: { maxLength: 120 } }} />
      <TextField label="Telefone com DDD" required type="tel" autoComplete="tel-national" value={f.phone} onChange={(e) => { setPhoneError(''); set('phone')(e); }} error={Boolean(phoneError)} helperText={phoneError || undefined} />
      {!dense && <TextField label="E-mail (opcional)" type="email" autoComplete="email" value={f.email} onChange={set('email')} slotProps={{ htmlInput: { maxLength: 160 } }} />}
      {!dense && <TextField label={messageLabel} multiline minRows={3} value={f.message} onChange={set('message')} slotProps={{ htmlInput: { maxLength: 2000 } }} />}
      <Box component="input" tabIndex={-1} autoComplete="off" aria-hidden="true" value={f.site} onChange={set('site')} sx={{ position: 'absolute', left: -9999, width: 1, height: 1 }} />
      <Consent checked={consent} onChange={setConsent} dense={dense} />
      {state === 'error' && <Alert severity="error">O contato não foi enviado. Confira a internet e tente de novo.</Alert>}
      <Button type="submit" variant="contained" disabled={state === 'sending'}>{state === 'sending' ? 'Enviando' : submit}</Button>
    </Box>
  );
}
