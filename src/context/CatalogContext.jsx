import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { defaultBrand } from '../config/brand';
import { IMOB_ID, isDemo } from '../config/firebase';
import { listPublished, loadBrand } from '../services/data';

const Ctx = createContext(null);
export const useCatalog = () => useContext(Ctx);

// A vitrine fica 10 min em cache na aba: navegar entre páginas não gera leitura nova no Firestore.
const KEY = `imob-vitrine-${IMOB_ID}`;
const TTL = 10 * 60e3;
const cached = () => {
  if (isDemo) return null;
  try { const c = JSON.parse(sessionStorage.getItem(KEY)); return c && Date.now() - c.at < TTL ? c : null; } catch { return null; }
};

export function CatalogProvider({ children }) {
  const [state, setState] = useState(() => { const c = cached(); return { properties: c?.properties || [], brand: { ...defaultBrand, ...c?.brand }, loading: !c, error: false }; });

  const refresh = useCallback(async () => {
    try {
      const [properties, brand] = await Promise.all([listPublished(), loadBrand().catch(() => null)]);
      setState({ properties, brand: { ...defaultBrand, ...brand }, loading: false, error: false });
      try { sessionStorage.setItem(KEY, JSON.stringify({ at: Date.now(), properties, brand })); } catch { /* sem espaço */ }
    } catch (e) {
      console.error('Falha ao carregar imóveis', e);
      setState((s) => ({ ...s, loading: false, error: true }));
    }
  }, []);
  useEffect(() => { if (!cached()) refresh(); }, [refresh]);

  const value = useMemo(() => {
    const active = state.properties.filter((p) => p.status === 'for_sale' || p.status === 'for_rent');
    const count = {};
    active.forEach((p) => { count[p.neighborhood] = (count[p.neighborhood] || 0) + 1; });
    const neighborhoods = Object.keys(count).sort((a, b) => count[b] - count[a] || a.localeCompare(b, 'pt-BR'));
    const cities = [...new Set(active.map((p) => p.city))].sort((a, b) => a.localeCompare(b, 'pt-BR'));
    return { ...state, active, neighborhoods, count, cities, places: [...neighborhoods, ...cities], refresh };
  }, [state, refresh]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
