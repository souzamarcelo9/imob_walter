import { Link as RouterLink } from 'react-router-dom';
import { Box, Chip, IconButton, Link, Tooltip, Typography } from '@mui/material';
import Favorite from '@mui/icons-material/Favorite';
import FavoriteBorder from '@mui/icons-material/FavoriteBorder';
import CompareArrows from '@mui/icons-material/CompareArrows';
import Photo from './Photo';
import { area, isRent, money, plural, priceLabel, STATUS } from '../lib/format';
import { useSession } from '../context/SessionContext';

export const facts = (p) => [
  p.area > 0 && area(p.area),
  p.bedrooms > 0 && plural(p.bedrooms, 'quarto', 'quartos'),
  p.bathrooms > 0 && plural(p.bathrooms, 'banheiro', 'banheiros'),
  p.parkingSpots > 0 && plural(p.parkingSpots, 'vaga', 'vagas'),
].filter(Boolean);

export const dropped = (p) => p.previousPrice > p.price && p.price > 0;

export function FavoriteButton({ property, sx }) {
  const { favorites, toggleFavorite } = useSession();
  const on = favorites.includes(property.id);
  const label = on ? 'Remover dos favoritos' : 'Salvar nos favoritos';
  return (
    <Tooltip title={label}>
      <IconButton aria-label={`${label}: ${property.title}`} aria-pressed={on} onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleFavorite(property.id); }}
        sx={{ bgcolor: '#fff', color: on ? 'secondary.main' : 'text.primary', '&:hover': { bgcolor: '#fff' }, ...sx }} size="small">
        {on ? <Favorite fontSize="small" /> : <FavoriteBorder fontSize="small" />}
      </IconButton>
    </Tooltip>
  );
}

export default function PropertyTile({ p, big, compare: showCompare, onHover, active, w = 640 }) {
  const { compare, toggleCompare } = useSession();
  const inCompare = compare.includes(p.id);
  return (
    <Box component="article" onMouseEnter={() => onHover?.(p.id)} onMouseLeave={() => onHover?.(null)}
      sx={{ position: 'relative', height: big ? '100%' : 'auto', display: 'flex', flexDirection: 'column', minWidth: 0 }}>
      <Box sx={{ position: 'relative', flex: big ? 1 : 'none', outline: active ? '3px solid' : 'none', outlineColor: 'primary.main' }}>
        <Photo src={p.images?.[0]} alt="" w={big ? 1000 : w} ratio={big ? { xs: '4 / 3', md: 'auto' } : '4 / 3'} sx={{ height: big ? { md: '100%' } : undefined, minHeight: big ? { md: 380 } : undefined, borderRadius: '3px' }} />
        <Box sx={{ position: 'absolute', left: 10, top: 10, display: 'flex', gap: 0.75 }}>
          {p.status !== 'for_sale' && <Chip size="small" label={STATUS[p.status]} sx={{ bgcolor: '#fff', color: 'text.primary' }} />}
          {dropped(p) && <Chip size="small" color="secondary" label="Baixou o preço" />}
        </Box>
        <FavoriteButton property={p} sx={{ position: 'absolute', right: 10, top: 10, zIndex: 2 }} />
      </Box>
      <Box sx={{ pt: 1.25 }}>
        <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1, flexWrap: 'wrap' }}>
          <Typography component="p" sx={{ fontWeight: 680, fontSize: big ? '1.5rem' : '1.2rem', fontStretch: '110%', letterSpacing: '-0.01em' }}>{priceLabel(p)}</Typography>
          {dropped(p) && <Typography component="s" variant="body2" color="text.secondary">{money(p.previousPrice)}</Typography>}
        </Box>
        <Link component={RouterLink} to={`/imovel/${p.id}`} color="text.primary" underline="none"
          sx={{ display: 'block', fontWeight: 560, lineHeight: 1.35, mt: 0.25, '&::after': { content: '""', position: 'absolute', inset: 0, zIndex: 1 }, '&:hover': { textDecoration: 'underline' } }}>{p.title}</Link>
        <Typography variant="body2" color="text.secondary">{p.neighborhood}, {p.city}</Typography>
        <Typography variant="body2" sx={{ mt: 0.5, display: 'flex', flexWrap: 'wrap', columnGap: 1.5 }}>{facts(p).map((f) => <span key={f}>{f}</span>)}</Typography>
        {isRent(p) && p.condominiumFee > 0 && <Typography variant="body2" color="text.secondary">Condomínio {money(p.condominiumFee)}</Typography>}
        {showCompare && (
          <Box component="button" type="button" aria-pressed={inCompare} onClick={() => toggleCompare(p.id)}
            sx={{ position: 'relative', zIndex: 2, mt: 0.75, p: 0, border: 0, bgcolor: 'transparent', font: 'inherit', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 0.5, color: inCompare ? 'secondary.main' : 'primary.main' }}>
            <CompareArrows sx={{ fontSize: 18 }} />{inCompare ? 'Na comparação' : 'Comparar'}
          </Box>
        )}
      </Box>
    </Box>
  );
}
