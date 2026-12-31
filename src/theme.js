import { alpha, createTheme, darken, getContrastRatio } from '@mui/material/styles';

const valid = (c, d) => (/^#[0-9a-f]{6}$/i.test(c || '') ? c : d);

// Azul e rosa da bandeira do Espírito Santo por padrão; cada imobiliária troca no painel.
export function buildTheme(brand) {
  const primary = valid(brand.primaryColor, '#123C69');
  const accent = valid(brand.accentColor, '#C93A63');
  const on = (c) => (getContrastRatio(c, '#fff') >= 4.5 ? '#fff' : '#14202E');
  const wide = { fontStretch: '112%', letterSpacing: '-0.02em', textWrap: 'balance' };
  return createTheme({
    palette: {
      primary: { main: primary, dark: darken(primary, 0.25), contrastText: on(primary) },
      secondary: { main: accent, dark: darken(accent, 0.2), contrastText: on(accent) },
      success: { main: '#1F7A4D' }, warning: { main: '#A85B00' }, error: { main: '#B3261E' },
      text: { primary: '#17273A', secondary: '#52637A' },
      background: { default: '#FFFFFF', paper: '#FFFFFF' },
      divider: '#D5DEE8', mist: '#EDF2F7',
    },
    shape: { borderRadius: 6 },
    typography: {
      fontFamily: '"Archivo Variable", system-ui, sans-serif',
      h1: { ...wide, fontWeight: 640, fontSize: 'clamp(2rem, 1.2rem + 2.6vw, 3.25rem)', lineHeight: 1.08 },
      h2: { ...wide, fontWeight: 620, fontSize: 'clamp(1.5rem, 1.2rem + 1.1vw, 2.1rem)', lineHeight: 1.15 },
      h3: { fontWeight: 620, fontSize: '1.2rem', lineHeight: 1.3, fontStretch: '106%' },
      h4: { fontWeight: 620, fontSize: '1.02rem', lineHeight: 1.35 },
      body1: { lineHeight: 1.6 }, button: { textTransform: 'none', fontWeight: 600, letterSpacing: 0 },
    },
    components: {
      MuiCssBaseline: { styleOverrides: {
        ':focus-visible': { outline: `3px solid ${accent}`, outlineOffset: 2 },
        '@media (prefers-reduced-motion: reduce)': { '*': { animationDuration: '0.01ms !important', transitionDuration: '0.01ms !important', scrollBehavior: 'auto !important' } },
        '@media print': { '.no-print': { display: 'none !important' } },
        '.leaflet-container': { fontFamily: 'inherit', zIndex: 0 },
        '.price-pin': { background: '#fff', color: '#17273A', border: `1.5px solid ${primary}`, borderRadius: 4, padding: '2px 7px', font: '600 12.5px/1.3 "Archivo Variable", sans-serif', whiteSpace: 'nowrap', width: 'max-content !important', height: 'auto !important', transform: 'translate(-50%, -100%)' },
        '.price-dot': { background: accent, border: '2px solid #fff', borderRadius: '50%', boxShadow: '0 0 0 1px rgba(23,39,58,.35)' },
        '.price-pin.on': { background: primary, color: on(primary), zIndex: '999 !important' },
      } },
      MuiButton: { defaultProps: { disableElevation: true }, styleOverrides: { root: { paddingInline: 18 }, sizeLarge: { paddingBlock: 11 } } },
      MuiPaper: { defaultProps: { elevation: 0 } },
      MuiTextField: { defaultProps: { size: 'small', fullWidth: true } },
      MuiChip: { styleOverrides: { root: { borderRadius: 4, fontWeight: 550 } } },
      MuiLink: { defaultProps: { underline: 'hover' } },
      MuiToggleButton: { styleOverrides: { root: { textTransform: 'none', fontWeight: 600, color: '#17273A', '&.Mui-disabled': { color: '#8A97A8' }, '&.Mui-selected': { background: alpha(primary, 0.1), color: primary } } } },
      MuiTab: { styleOverrides: { root: { textTransform: 'none', fontWeight: 600 } } },
    },
  });
}
