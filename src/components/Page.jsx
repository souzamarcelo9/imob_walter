import { Box, Container, Typography } from '@mui/material';
import { useCatalog } from '../context/CatalogContext';

// Título e descrição da aba (o React 19 move <title> e <meta> para o <head>).
export function Seo({ title, description, image }) {
  const { brand } = useCatalog();
  const full = title ? `${title} | ${brand.name}` : `${brand.name}: ${brand.tagline}`;
  return (
    <>
      <title>{full}</title>
      <meta name="description" content={(description || brand.tagline).slice(0, 160)} />
      <meta property="og:title" content={full} />
      {image && <meta property="og:image" content={image} />}
    </>
  );
}

export default function Page({ title, intro, children, width = 'md', seo }) {
  return (
    <Container maxWidth={width} sx={{ pt: { xs: 4, md: 6 } }}>
      <Seo title={seo || title} description={intro} />
      <Typography variant="h1" sx={{ mb: intro ? 1 : 3 }}>{title}</Typography>
      {intro && <Typography color="text.secondary" sx={{ mb: 4, maxWidth: '65ch' }}>{intro}</Typography>}
      <Box>{children}</Box>
    </Container>
  );
}
