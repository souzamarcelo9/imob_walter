import { useState } from 'react';
import { Box } from '@mui/material';
import { img } from '../lib/format';

// Foto com tamanhos responsivos e um substituto neutro se o arquivo falhar.
export default function Photo({ src, alt, w = 800, ratio = '4 / 3', eager, sizes, sx, ...rest }) {
  const [bad, setBad] = useState(null);
  const failed = !src || bad === src;
  return (
    <Box sx={{ aspectRatio: ratio, bgcolor: 'mist', overflow: 'hidden', position: 'relative', ...sx }} {...rest}>
      {failed ? (
        <Box role="img" aria-label={alt} sx={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', color: 'text.secondary' }}>
          <svg width="44" height="44" viewBox="0 0 32 32" aria-hidden="true"><path d="M5 15 16 6l11 9v12h-8v-7h-6v7H5z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" /></svg>
        </Box>
      ) : (
        <Box component="img" src={img(src, w)} srcSet={src.includes('images.unsplash.com') ? `${img(src, Math.round(w / 2))} ${Math.round(w / 2)}w, ${img(src, w)} ${w}w, ${img(src, w * 2)} ${w * 2}w` : undefined}
          sizes={sizes || `(max-width: 700px) 100vw, ${w}px`} alt={alt} loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : undefined} decoding="async"
          onError={() => setBad(src)} sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
      )}
    </Box>
  );
}
