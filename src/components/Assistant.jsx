import { useEffect, useRef, useState } from 'react';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import { Box, Button, Chip, Fab, IconButton, InputBase, Paper, Typography } from '@mui/material';
import ChatBubbleOutline from '@mui/icons-material/ChatBubbleOutlined';
import Close from '@mui/icons-material/Close';
import Send from '@mui/icons-material/Send';
import WhatsApp from '@mui/icons-material/WhatsApp';
import Photo from './Photo';
import LeadForm from './LeadForm';
import { reply, START, summary } from '../lib/assistant';
import { emptyFilters, paramsFromFilters } from '../lib/search';
import { priceLabel, whatsappUrl } from '../lib/format';
import { useCatalog } from '../context/CatalogContext';

export default function Assistant() {
  const catalog = useCatalog();
  const { brand } = catalog;
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [ctx, setCtx] = useState({});
  const [log, setLog] = useState([{ bot: true, text: 'Olá! Sou o assistente automático do site. Diga o que você procura, com bairro e valor, e eu mostro o que temos.', chips: START }]);
  const end = useRef(null);
  const input = useRef(null);
  useEffect(() => { end.current?.scrollIntoView({ block: 'end' }); }, [log, open]);
  useEffect(() => { if (open) input.current?.focus(); }, [open]);

  const say = (t) => {
    if (!t.trim()) return;
    const r = reply(t, ctx, catalog);
    setCtx(r.ctx); setText('');
    setLog((l) => [...l, { text: t }, { bot: true, ...r }]);
  };
  const interest = () => (Object.keys(ctx).length ? summary(ctx) : '');
  const hasBar = pathname.startsWith('/imovel/');

  if (pathname.startsWith('/painel')) return null;
  if (!open) {
    return (
      <Fab variant="extended" color="primary" className="no-print" onClick={() => setOpen(true)} sx={{ position: 'fixed', right: 20, bottom: { xs: hasBar ? 84 : 20, md: 20 }, zIndex: 1100, boxShadow: 3, gap: 1 }}>
        <ChatBubbleOutline fontSize="small" /><Box component="span" sx={{ display: { xs: 'none', md: 'inline' } }}>Ajuda para achar imóvel</Box><Box component="span" sx={{ display: { md: 'none' } }}>Ajuda</Box>
      </Fab>
    );
  }
  return (
    <Paper role="dialog" aria-label="Assistente de busca" className="no-print" onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}
      sx={{ position: 'fixed', zIndex: 1250, right: { xs: 0, sm: 20 }, bottom: { xs: 0, sm: 20 }, width: { xs: '100%', sm: 390 }, height: { xs: '100dvh', sm: 'min(620px, calc(100dvh - 40px))' }, display: 'flex', flexDirection: 'column', boxShadow: 8, overflow: 'hidden', borderRadius: { xs: 0, sm: 1 } }}>
      <Box sx={{ bgcolor: 'primary.main', color: 'primary.contrastText', px: 2, py: 1.25, display: 'flex', alignItems: 'center' }}>
        <Typography component="h2" sx={{ fontWeight: 650, flex: 1 }}>Assistente de busca</Typography>
        {brand.whatsapp && <IconButton color="inherit" aria-label="Falar pelo WhatsApp" href={whatsappUrl(brand.whatsapp, `Olá! ${interest() ? `Procuro: ${interest()}.` : 'Vim pelo site e preciso de ajuda.'}`)} target="_blank" rel="noopener"><WhatsApp /></IconButton>}
        <IconButton color="inherit" aria-label="Fechar assistente" onClick={() => setOpen(false)}><Close /></IconButton>
      </Box>
      <Box sx={{ flex: 1, overflowY: 'auto', p: 2, display: 'flex', flexDirection: 'column', gap: 1.5 }} aria-live="polite">
        {log.map((m, i) => (
          <Box key={i} sx={{ alignSelf: m.bot ? 'stretch' : 'flex-end', maxWidth: m.bot ? '100%' : '85%' }}>
            <Typography variant="body2" sx={m.bot ? {} : { bgcolor: 'primary.main', color: 'primary.contrastText', px: 1.5, py: 1, borderRadius: '10px 10px 2px 10px' }}>{m.text}</Typography>
            {m.results?.map((p) => (
              <Box key={p.id} component={RouterLink} to={`/imovel/${p.id}`} onClick={() => { if (window.innerWidth < 600) setOpen(false); }}
                sx={{ display: 'flex', gap: 1.25, mt: 1, color: 'text.primary', textDecoration: 'none', '&:hover .t': { textDecoration: 'underline' } }}>
                <Photo src={p.images[0]} alt="" w={160} ratio="1" sx={{ width: 72, flex: 'none', borderRadius: '3px' }} />
                <Box sx={{ minWidth: 0 }}>
                  <Typography variant="body2" sx={{ fontWeight: 680 }}>{priceLabel(p)}</Typography>
                  <Typography className="t" variant="body2" noWrap>{p.title}</Typography>
                  <Typography variant="body2" color="text.secondary" noWrap>{p.neighborhood}, {p.city}</Typography>
                </Box>
              </Box>
            ))}
            {m.total > 3 && <Button size="small" component={RouterLink} to={`/imoveis?${paramsFromFilters({ ...emptyFilters, ...m.ctx })}`} sx={{ mt: 1 }}>Ver os {m.total} imóveis</Button>}
            {m.link && <Button size="small" variant="outlined" component={RouterLink} to={m.link[0]} sx={{ mt: 1 }}>{m.link[1]}</Button>}
            {m.form && <Box sx={{ mt: 1.5 }}><LeadForm dense source="chatbot" interest={interest} submit="Pedir contato" /></Box>}
            {m.chips && i === log.length - 1 && <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, mt: 1.25 }}>{m.chips.map((c) => <Chip key={c} label={c} size="small" variant="outlined" color="primary" onClick={() => say(c)} />)}</Box>}
          </Box>
        ))}
        <div ref={end} />
      </Box>
      <Box component="form" onSubmit={(e) => { e.preventDefault(); say(text); }} sx={{ borderTop: 1, borderColor: 'divider', p: 1, display: 'flex' }}>
        <InputBase inputRef={input} value={text} onChange={(e) => setText(e.target.value)} placeholder="Ex.: casa em Itapuã até 900 mil" sx={{ flex: 1, px: 1 }} inputProps={{ 'aria-label': 'Sua mensagem', maxLength: 300 }} />
        <IconButton type="submit" color="primary" aria-label="Enviar" disabled={!text.trim()}><Send /></IconButton>
      </Box>
    </Paper>
  );
}
