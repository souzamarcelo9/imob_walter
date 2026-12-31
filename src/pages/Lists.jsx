import { Link as RouterLink } from 'react-router-dom';
import { Box, Button, Link, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from '@mui/material';
import Page from '../components/Page';
import Photo from '../components/Photo';
import PropertyTile from '../components/PropertyTile';
import { useCatalog } from '../context/CatalogContext';
import { useSession } from '../context/SessionContext';
import { AMENITIES, area, isRent, money, priceLabel, TYPES } from '../lib/format';

export function Favorites() {
  const { properties } = useCatalog();
  const { favorites, user } = useSession();
  const list = favorites.map((id) => properties.find((p) => p.id === id)).filter(Boolean).reverse();
  return (
    <Page title="Favoritos" width="xl">
      {!user && list.length > 0 && <Typography sx={{ mb: 3 }}><Link component={RouterLink} to="/entrar">Entre na sua conta</Link> para ver esta lista em outros aparelhos.</Typography>}
      {list.length ? <Box sx={{ display: 'grid', gap: 3, rowGap: 4, gridTemplateColumns: 'repeat(auto-fill, minmax(270px, 1fr))' }}>{list.map((p) => <PropertyTile key={p.id} p={p} compare />)}</Box>
        : <><Typography color="text.secondary" sx={{ mb: 2 }}>Toque no coração de um imóvel para guardá-lo aqui.</Typography><Button component={RouterLink} to="/imoveis" variant="contained">Ver imóveis</Button></>}
      {list.length > 1 && <Button component={RouterLink} to="/comparar" sx={{ mt: 4 }}>Comparar imóveis escolhidos</Button>}
    </Page>
  );
}

export function Compare() {
  const { properties } = useCatalog();
  const { compare, toggleCompare } = useSession();
  const list = compare.map((id) => properties.find((p) => p.id === id)).filter(Boolean);
  if (list.length < 2) return <Page title="Comparar imóveis" intro="Escolha dois ou três imóveis na lista e toque em Comparar."><Button component={RouterLink} to="/imoveis" variant="contained">Escolher imóveis</Button></Page>;
  const min = (vals) => { const n = vals.filter((v) => v > 0); return n.length > 1 && new Set(n).size > 1 ? Math.min(...n) : null; };
  const rows = [
    ['Preço', (p) => priceLabel(p), (p) => p.price], ['Preço por m²', (p) => (p.area && !isRent(p) ? money(p.price / p.area) : '—'), (p) => (p.area && !isRent(p) ? p.price / p.area : 0)],
    ['Condomínio', (p) => (p.condominiumFee ? money(p.condominiumFee) : 'Não tem'), (p) => p.condominiumFee], ['IPTU por ano', (p) => (p.iptu ? money(p.iptu) : '—'), (p) => p.iptu],
    ['Tipo', (p) => TYPES[p.type]], ['Bairro', (p) => `${p.neighborhood}, ${p.city}`], ['Área', (p) => (p.area ? area(p.area) : '—')], ['Quartos', (p) => p.bedrooms || '—'], ['Suítes', (p) => p.suites || '—'], ['Banheiros', (p) => p.bathrooms || '—'], ['Vagas', (p) => p.parkingSpots || '—'], ['Ano', (p) => p.yearBuilt || '—'],
    ...Object.entries(AMENITIES).filter(([k]) => list.some((p) => p[k])).map(([k, t]) => [t, (p) => (p[k] ? 'Sim' : 'Não')]),
  ];
  return (
    <Page title="Comparar imóveis" width="lg">
      <TableContainer>
        <Table sx={{ minWidth: 220 + list.length * 200 }}>
          <TableHead><TableRow><TableCell sx={{ width: 150 }} />{list.map((p) => (
            <TableCell key={p.id} sx={{ verticalAlign: 'top' }}><Photo src={p.images[0]} alt="" w={400} sx={{ borderRadius: '3px', mb: 1 }} /><Link component={RouterLink} to={`/imovel/${p.id}`} color="text.primary" sx={{ fontWeight: 650 }}>{p.title}</Link><br /><Button size="small" sx={{ px: 0 }} onClick={() => toggleCompare(p.id)}>Tirar da comparação</Button></TableCell>))}</TableRow></TableHead>
          <TableBody>{rows.map(([label, show, num]) => { const best = num && min(list.map(num)); return (
            <TableRow key={label}><TableCell component="th" scope="row" sx={{ color: 'text.secondary' }}>{label}</TableCell>{list.map((p) => <TableCell key={p.id} sx={{ fontWeight: best && num(p) === best ? 700 : 400 }}>{show(p)}{best && num(p) === best && <Typography component="span" variant="body2" color="success.main" sx={{ ml: 1 }}>menor</Typography>}</TableCell>)}</TableRow>); })}</TableBody>
        </Table>
      </TableContainer>
    </Page>
  );
}
