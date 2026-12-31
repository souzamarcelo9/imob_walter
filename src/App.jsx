import { lazy, Suspense, useMemo } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom';
import { CssBaseline, LinearProgress, ThemeProvider } from '@mui/material';
import { buildTheme } from './theme';
import { CatalogProvider, useCatalog } from './context/CatalogContext';
import { SessionProvider } from './context/SessionContext';
import { NoticeProvider } from './context/NoticeContext';
import Layout from './components/Layout';
import Home from './pages/Home';
import Listings from './pages/Listings';

const page = (load, name) => lazy(() => load().then((m) => ({ default: m[name] })));
const Detail = lazy(() => import('./pages/Detail'));
const Schedule = lazy(() => import('./pages/Schedule'));
const Favorites = page(() => import('./pages/Lists'), 'Favorites');
const Compare = page(() => import('./pages/Lists'), 'Compare');
const Financing = page(() => import('./pages/Info'), 'Financing');
const Owner = page(() => import('./pages/Info'), 'Owner');
const Contact = page(() => import('./pages/Info'), 'Contact');
const Privacy = page(() => import('./pages/Info'), 'Privacy');
const NotFound = page(() => import('./pages/Info'), 'NotFound');
const Login = page(() => import('./pages/Account'), 'Login');
const Account = page(() => import('./pages/Account'), 'Account');
const Admin = lazy(() => import('./pages/admin/Admin'));

// Endereços do site antigo continuam funcionando.
const To = ({ path }) => { const { id } = useParams(); const { search } = useLocation(); return <Navigate to={path.replace(':id', id) + search} replace />; };

function Themed() {
  const { brand } = useCatalog();
  const { primaryColor, accentColor } = brand;
  const theme = useMemo(() => buildTheme({ primaryColor, accentColor }), [primaryColor, accentColor]);
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <NoticeProvider>
        <Suspense fallback={<LinearProgress aria-label="Carregando" />}>
          <Routes>
            <Route path="painel/*" element={<Admin />} />
            <Route element={<Layout />}>
              <Route index element={<Home />} />
              <Route path="imoveis" element={<Listings />} />
              <Route path="imovel/:id" element={<Detail />} />
              <Route path="agendar/:id" element={<Schedule />} />
              <Route path="favoritos" element={<Favorites />} />
              <Route path="comparar" element={<Compare />} />
              <Route path="financiamento" element={<Financing />} />
              <Route path="anunciar" element={<Owner />} />
              <Route path="contato" element={<Contact />} />
              <Route path="privacidade" element={<Privacy />} />
              <Route path="entrar" element={<Login key="in" />} />
              <Route path="cadastro" element={<Login key="up" signup />} />
              <Route path="minha-conta" element={<Account />} />
              {[['properties', '/imoveis'], ['property/:id', '/imovel/:id'], ['schedule/:id', '/agendar/:id'], ['login', '/entrar'], ['signup', '/cadastro'], ['dashboard', '/minha-conta'], ['favorites', '/favoritos'], ['contact', '/contato'], ['privacy', '/privacidade'], ['admin', '/painel']].map(([from, to]) => <Route key={from} path={from} element={<To path={to} />} />)}
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </Suspense>
      </NoticeProvider>
    </ThemeProvider>
  );
}

export default function App() {
  return <BrowserRouter><CatalogProvider><SessionProvider><Themed /></SessionProvider></CatalogProvider></BrowserRouter>;
}
