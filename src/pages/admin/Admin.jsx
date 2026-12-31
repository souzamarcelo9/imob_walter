import { useState } from 'react';
import { Link as RouterLink, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Alert, Box, Button, Container, Drawer, IconButton, LinearProgress, Typography } from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import { Brand } from '../../components/Layout';
import { Seo } from '../../components/Page';
import { useSession } from '../../context/SessionContext';
import { isDemo } from '../../config/firebase';
import Overview from './Overview';
import Properties from './Properties';
import PropertyForm from './PropertyForm';
import Leads from './Leads';
import Visits from './Visits';
import Team from './Team';
import Settings from './Settings';

const NAV = [['/painel', 'Visão geral'], ['/painel/imoveis', 'Imóveis'], ['/painel/leads', 'Leads'], ['/painel/visitas', 'Visitas'], ['/painel/equipe', 'Equipe'], ['/painel/configuracoes', 'Configurações', true]];

export default function Admin() {
  const { user, ready, isStaff, isAdmin, logout } = useSession();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  if (!ready) return <LinearProgress />;
  if (!user) return <Navigate to="/entrar" state={{ from: pathname }} replace />;
  if (!isStaff) {
    return (
      <Container maxWidth="sm" sx={{ pt: 8 }}>
        <Typography variant="h1" sx={{ mb: 2 }}>Sua conta ainda não faz parte da equipe</Typography>
        <Typography sx={{ mb: 2 }}>Envie este código a um administrador da imobiliária para receber acesso:</Typography>
        <Alert severity="info" icon={false} sx={{ mb: 3, fontFamily: 'monospace' }}>{user.uid}</Alert>
        <Button component={RouterLink} to="/" variant="contained">Voltar ao site</Button>
      </Container>
    );
  }
  const on = (to) => (to === '/painel' ? pathname === to : pathname.startsWith(to));
  const nav = (
    <Box component="nav" aria-label="Painel" sx={{ display: 'grid', gap: 0.5, p: 2, width: 220, alignContent: 'start', height: '100%', bgcolor: 'primary.main', color: 'primary.contrastText' }}>
      <Brand sx={{ mb: 2, px: 1.5, whiteSpace: 'normal' }} />
      {NAV.filter(([, , admin]) => !admin || isAdmin).map(([to, t]) => <Button key={to} component={RouterLink} to={to} onClick={() => setOpen(false)} color="inherit" aria-current={on(to) ? 'page' : undefined} sx={{ justifyContent: 'flex-start', px: 1.5, bgcolor: on(to) ? 'rgba(255,255,255,.16)' : 'transparent' }}>{t}</Button>)}
      <Box sx={{ mt: 3, display: 'grid' }}><Button component={RouterLink} to="/" color="inherit" sx={{ justifyContent: 'flex-start', px: 1.5 }}>Ver o site</Button><Button color="inherit" onClick={logout} sx={{ justifyContent: 'flex-start', px: 1.5 }}>Sair</Button></Box>
    </Box>
  );
  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <Seo title="Painel" />
      <Box sx={{ display: { xs: 'none', md: 'block' }, flex: 'none', bgcolor: 'primary.main' }}><Box sx={{ position: 'sticky', top: 0 }}>{nav}</Box></Box>
      <Drawer open={open} onClose={() => setOpen(false)}>{nav}</Drawer>
      <Box component="main" sx={{ flex: 1, minWidth: 0, p: { xs: 2, md: 4 } }}>
        <IconButton aria-label="Abrir menu" onClick={() => setOpen(true)} sx={{ display: { md: 'none' }, ml: -1 }}><MenuIcon /></IconButton>
        {isDemo && <Alert severity="info" sx={{ mb: 3 }}>Painel de teste. As alterações ficam só neste navegador.</Alert>}
        <Routes>
          <Route index element={<Overview />} />
          <Route path="imoveis" element={<Properties />} />
          <Route path="imoveis/novo" element={<PropertyForm key="novo" />} />
          <Route path="imoveis/:id" element={<PropertyForm />} />
          <Route path="leads" element={<Leads />} />
          <Route path="visitas" element={<Visits />} />
          <Route path="equipe" element={<Team />} />
          <Route path="configuracoes" element={isAdmin ? <Settings /> : <Navigate to="/painel" replace />} />
          <Route path="*" element={<Navigate to="/painel" replace />} />
        </Routes>
      </Box>
    </Box>
  );
}
