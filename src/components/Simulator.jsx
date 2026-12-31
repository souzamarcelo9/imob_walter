import { useState } from 'react';
import { Box, Slider, TextField, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import { simulate } from '../lib/finance';
import { money, moneyCents } from '../lib/format';
import { useCatalog } from '../context/CatalogContext';

const Row = ({ k, v, strong }) => (
  <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, py: 0.75, borderBottom: 1, borderColor: 'divider' }}>
    <Typography variant="body2" color="text.secondary">{k}</Typography>
    <Typography variant="body2" sx={{ fontWeight: strong ? 700 : 560, fontVariantNumeric: 'tabular-nums' }}>{v}</Typography>
  </Box>
);

export default function Simulator({ price: fixed }) {
  const { brand } = useCatalog();
  const [price, setPrice] = useState(fixed || 500000);
  const [downPct, setDown] = useState(20);
  const [years, setYears] = useState(30);
  const [rate, setRate] = useState(brand.annualRate || 11.49);
  const [system, setSystem] = useState('SAC');
  const value = fixed || price;
  const down = (value * downPct) / 100;
  const r = simulate({ price: value, down, years, annualRate: Number(rate) || 0, system });
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: { xs: 3, md: 5 } }}>
      <Box sx={{ display: 'grid', gap: 2, alignContent: 'start' }}>
        {!fixed && <TextField label="Valor do imóvel" value={money(price)} onChange={(e) => setPrice(Math.min(1e8, Number(e.target.value.replace(/\D/g, '')) || 0))} slotProps={{ htmlInput: { inputMode: 'numeric' } }} />}
        <Box>
          <Typography variant="body2" id="sim-entrada">Entrada de {downPct}%: <b>{money(down)}</b></Typography>
          <Slider aria-labelledby="sim-entrada" min={10} max={90} step={5} value={downPct} onChange={(_, v) => setDown(v)} />
        </Box>
        <Box>
          <Typography variant="body2" id="sim-prazo">Prazo: <b>{years} anos</b></Typography>
          <Slider aria-labelledby="sim-prazo" min={5} max={35} value={years} onChange={(_, v) => setYears(v)} />
        </Box>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
          <TextField label="Juros ao ano (%)" type="number" value={rate} onChange={(e) => setRate(e.target.value)} slotProps={{ htmlInput: { step: 0.01, min: 0, max: 40 } }} />
          <ToggleButtonGroup exclusive size="small" value={system} onChange={(_, v) => v && setSystem(v)} aria-label="Sistema de amortização">
            <ToggleButton value="SAC">SAC</ToggleButton><ToggleButton value="PRICE">Price</ToggleButton>
          </ToggleButtonGroup>
        </Box>
      </Box>
      <Box aria-live="polite">
        <Typography variant="body2" color="text.secondary">{system === 'SAC' ? 'Primeira parcela' : 'Parcela fixa'}</Typography>
        <Typography sx={{ fontWeight: 680, fontSize: '2rem', fontStretch: '110%', letterSpacing: '-0.02em', mb: 1 }}>{moneyCents(r.first)}</Typography>
        {system === 'SAC' && <Row k="Última parcela" v={moneyCents(r.last)} />}
        <Row k="Valor financiado" v={money(r.loan)} />
        <Row k="Renda familiar sugerida" v={money(r.income)} strong />
        <Row k="Total de juros no período" v={money(r.interest)} />
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>Estimativa sem seguros, tarifas e correção pela TR. A taxa e o valor aprovado dependem do banco.</Typography>
      </Box>
    </Box>
  );
}
