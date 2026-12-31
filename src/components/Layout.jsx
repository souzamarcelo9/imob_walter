import { useEffect, useState } from 'react';
import { Link as RouterLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Alert, Badge, Box, Button, Container, Divider, Drawer, IconButton, Link, Menu, MenuItem, TextField, Tooltip, Typography } from '@mui/material';
import FavoriteBorder from '@mui/icons-material/FavoriteBorder';
import MenuIcon from '@mui/icons-material/Menu';
import PersonOutline from '@mui/icons-material/PersonOutlined';
import Assistant from './Assistant';
import { useCatalog } from '../context/CatalogContext';
import { useSession } from '../context/SessionContext';
import { useNotice } from '../context/NoticeContext';
import { createLead } from '../services/data';
import { resetDemo } from '../services/backend';
import { isDemo } from '../config/firebase';
import { TYPES_PLURAL, whatsappUrl } from '../lib/format';

const NAV = [['/imoveis?deal=sale', 'Comprar'], ['/imoveis?deal=rent', 'Alugar'], ['/financiamento', 'Financiamento'], ['/anunciar', 'Anunciar imóvel'], ['/contato', 'Contato']];

export const Brand = ({ sx }) => {
  const { brand } = useCatalog();
  return <Typography component={RouterLink} to="/" sx={{ fontWeight: 720, fontStretch: '118%', fontSize: '1.2rem', letterSpacing: '-0.03em', color: 'inherit', textDecoration: 'none', whiteSpace: 'nowrap', ...sx }}>{brand.name}</Typography>;
};

function AccountMenu() {
  const { user, isStaff, logout } = useSession();
  const navigate = useNavigate();
  const [el, setEl] = useState(null);
  if (!user) return <Button component={RouterLink} to="/entrar" variant="outlined" size="small">Entrar</Button>;
  const go = (to) => () => { setEl(null); navigate(to); };
  return (
    <>
      {isStaff && <Button component={RouterLink} to="/painel" variant="contained" size="small" sx={{ display: { xs: 'none', sm: 'inline-flex' } }}>Painel</Button>}
      <Tooltip title="Minha conta"><IconButton aria-label="Minha conta" aria-haspopup="menu" color="inherit" onClick={(e) => setEl(e.currentTarget)}><PersonOutline /></IconButton></Tooltip>
      <Menu anchorEl={el} open={Boolean(el)} onClose={() => setEl(null)}>
        <MenuItem disabled>{user.name || user.email}</MenuItem>
        <MenuItem onClick={go('/minha-conta')}>Minha conta</MenuItem>
        {isStaff && <MenuItem onClick={go('/painel')}>Painel da imobiliária</MenuItem>}
        <Divider />
        <MenuItem onClick={async () => { setEl(null); await logout(); navigate('/'); }}>Sair</MenuItem>
      </Menu>
    </>
  );
}

function Header() {
  const { favorites } = useSession();
  const [open, setOpen] = useState(false);
  const { search, pathname } = useLocation();
  const isOn = (to) => { const [p, q] = to.split('?'); return pathname === p && (!q || search.includes(q)); };
  return (
    <Box component="header" className="no-print" sx={{ position: 'sticky', top: 0, zIndex: 1000, bgcolor: '#fff', borderBottom: 1, borderColor: 'divider', color: 'primary.main' }}>
      <Container maxWidth="xl" sx={{ display: 'flex', alignItems: 'center', gap: { xs: 0.5, md: 3 }, height: 64 }}>
        <IconButton aria-label="Abrir menu" onClick={() => setOpen(true)} sx={{ display: { md: 'none' }, ml: -1 }}><MenuIcon /></IconButton>
        <Brand />
        <Box component="nav" aria-label="Principal" sx={{ display: { xs: 'none', md: 'flex' }, gap: 0.5, flex: 1 }}>
          {NAV.map(([to, t]) => <Button key={to} component={RouterLink} to={to} color="inherit" aria-current={isOn(to) ? 'page' : undefined} sx={{ px: 1.5, color: 'text.primary', boxShadow: isOn(to) ? (th) => `inset 0 -2px ${th.palette.secondary.main}` : 'none', borderRadius: 0 }}>{t}</Button>)}
        </Box>
        <Box sx={{ ml: 'auto', display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <Tooltip title="Favoritos"><IconButton component={RouterLink} to="/favoritos" aria-label={`Favoritos: ${favorites.length}`} color="inherit"><Badge badgeContent={favorites.length} color="secondary"><FavoriteBorder /></Badge></IconButton></Tooltip>
          <AccountMenu />
        </Box>
      </Container>
      <Drawer open={open} onClose={() => setOpen(false)}>
        <Box component="nav" aria-label="Menu" sx={{ width: 270, p: 2, display: 'grid', gap: 0.5 }}>
          <Brand sx={{ color: 'primary.main', mb: 1 }} />
          {[...NAV, ['/favoritos', 'Favoritos'], ['/minha-conta', 'Minha conta']].map(([to, t]) => <Button key={to} component={RouterLink} to={to} onClick={() => setOpen(false)} sx={{ justifyContent: 'flex-start', color: 'text.primary', fontSize: '1rem' }}>{t}</Button>)}
        </Box>
      </Drawer>
    </Box>
  );
}

function Newsletter() {
  const notify = useNotice();
  const [email, setEmail] = useState('');
  const send = async (e) => {
    e.preventDefault();
    try { await createLead({ name: 'Inscrição por e-mail', email, phone: '', message: '', source: 'newsletter' }); setEmail(''); notify('E-mail cadastrado.'); } catch { notify('O e-mail não foi cadastrado. Tente de novo.', 'error'); }
  };
  return (
    <Box component="form" onSubmit={send}>
      <Typography component="h2" variant="h4" sx={{ mb: 1 }}>Receba imóveis novos por e-mail</Typography>
      <Box sx={{ display: 'flex', gap: 1 }}>
        <TextField type="email" required placeholder="seu@email.com" value={email} onChange={(e) => setEmail(e.target.value)} slotProps={{ htmlInput: { 'aria-label': 'Seu e-mail', maxLength: 160 } }} sx={{ '& .MuiInputBase-root': { bgcolor: '#fff' } }} />
        <Button type="submit" variant="contained" color="secondary">Cadastrar</Button>
      </Box>
      <Typography variant="body2" sx={{ mt: 1, opacity: 0.85 }}>Ao cadastrar, você aceita a <Link component={RouterLink} to="/privacidade" color="inherit" underline="always">política de privacidade</Link>.</Typography>
    </Box>
  );
}

function Footer() {
  const { brand, neighborhoods } = useCatalog();
  const col = (title, items) => (
    <Box>
      <Typography component="h2" variant="h4" sx={{ mb: 1 }}>{title}</Typography>
      {items.map(([to, t]) => <Link key={to} component={RouterLink} to={to} color="inherit" variant="body2" sx={{ display: 'block', py: 0.4, opacity: 0.9 }}>{t}</Link>)}
    </Box>
  );
  const ig = brand.instagram && `https://instagram.com/${brand.instagram.replace(/^.*instagram\.com\//, '').replace(/^@/, '')}`;
  return (
    <Box component="footer" className="no-print" sx={{ bgcolor: 'primary.main', color: 'primary.contrastText', mt: 10, pt: 7, pb: 4 }}>
      <Container maxWidth="xl">
        <Box sx={{ display: 'grid', gap: 4, gridTemplateColumns: { xs: '1fr 1fr', md: '1.6fr 1fr 1fr 1.6fr' } }}>
          <Box sx={{ gridColumn: { xs: '1 / -1', md: 'auto' } }}>
            <Brand />
            <Typography variant="body2" sx={{ mt: 1, maxWidth: 340, opacity: 0.9 }}>{brand.about || brand.tagline}</Typography>
            <Box sx={{ mt: 2, display: 'grid', gap: 0.4, fontSize: '0.875rem' }}>
              {brand.address && <span>{brand.address}</span>}
              {brand.phone && <Link color="inherit" href={`tel:+55${brand.phone.replace(/\D/g, '')}`}>{brand.phone}</Link>}
              {brand.whatsapp && <Link color="inherit" href={whatsappUrl(brand.whatsapp, 'Olá! Vim pelo site.')} target="_blank" rel="noopener">WhatsApp {brand.whatsapp}</Link>}
              {brand.email && <Link color="inherit" href={`mailto:${brand.email}`}>{brand.email}</Link>}
              {brand.hours && <span>{brand.hours}</span>}
              {ig && <Link color="inherit" href={ig} target="_blank" rel="noopener">Instagram</Link>}
              {brand.facebook?.startsWith('https://') && <Link color="inherit" href={brand.facebook} target="_blank" rel="noopener">Facebook</Link>}
            </Box>
          </Box>
          {col('Tipos', Object.entries(TYPES_PLURAL).map(([k, t]) => [`/imoveis?type=${k}`, t]))}
          {col('Bairros', neighborhoods.slice(0, 6).map((n) => [`/imoveis?place=${encodeURIComponent(n)}`, n]))}
          <Box sx={{ gridColumn: { xs: '1 / -1', md: 'auto' } }}><Newsletter /></Box>
        </Box>
        <Box sx={{ mt: 6, display: 'flex', flexWrap: 'wrap', gap: 3, fontSize: '0.875rem', opacity: 0.9 }}>
          <span>© {new Date().getFullYear()} {brand.name}{brand.creci && `, CRECI ${brand.creci}`}</span>
          <Link component={RouterLink} to="/privacidade" color="inherit">Privacidade</Link>
        </Box>
      </Container>
    </Box>
  );
}

export default function Layout() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Box component="a" href="#conteudo" sx={{ position: 'absolute', left: -9999, '&:focus': { left: 8, top: 8, zIndex: 2000, bgcolor: '#fff', p: 1 } }}>Pular para o conteúdo</Box>
      {isDemo && <Alert severity="info" className="no-print" sx={{ borderRadius: 0, py: 0 }} action={<Button color="inherit" size="small" onClick={resetDemo}>Reiniciar</Button>}>Modo demonstração: dados de exemplo, salvos só neste navegador.</Alert>}
      <Header />
      <Box component="main" id="conteudo" sx={{ flex: 1 }}><Outlet /></Box>
      <Footer />
      <Assistant />
    </Box>
  );
}
