import { useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Box, Button, Link, MenuItem, TextField, Typography } from '@mui/material';
import WhatsApp from '@mui/icons-material/WhatsApp';
import Page from '../components/Page';
import LeadForm from '../components/LeadForm';
import Simulator from '../components/Simulator';
import { useCatalog } from '../context/CatalogContext';
import { TYPES, whatsappUrl } from '../lib/format';

export const Financing = () => (
  <Page title="Simule o financiamento" intro="Mude entrada, prazo e juros para ver a parcela na hora." width="lg">
    <Simulator />
    <Box sx={{ mt: 7, pt: 4, borderTop: 1, borderColor: 'divider', maxWidth: 480 }}><Typography variant="h2" sx={{ mb: 2 }}>Quer ajuda para aprovar o crédito?</Typography><LeadForm source="simulator" defaultMessage="Quero ajuda com a aprovação do financiamento." submit="Pedir ajuda" /></Box>
  </Page>
);

export function Owner() {
  const [o, setO] = useState({ deal: 'Vender', type: 'apartment', where: '', size: '' });
  const set = (k) => (e) => setO((x) => ({ ...x, [k]: e.target.value }));
  return (
    <Page title="Anuncie seu imóvel" intro="Preencha o básico. Um corretor liga para avaliar o preço e combinar a visita." width="sm">
      <LeadForm source="owner" messageLabel="Conte mais (opcional)" submit="Pedir avaliação" interest={() => `${o.deal} ${TYPES[o.type].toLowerCase()} em ${o.where}${o.size ? `, ${o.size} m²` : ''}`}
        extra={(
          <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.5 }}>
            <TextField select label="Quero" value={o.deal} onChange={set('deal')}><MenuItem value="Vender">Vender</MenuItem><MenuItem value="Alugar">Alugar</MenuItem><MenuItem value="Vender ou alugar">Vender ou alugar</MenuItem></TextField>
            <TextField select label="Tipo" value={o.type} onChange={set('type')}>{Object.entries(TYPES).map(([k, t]) => <MenuItem key={k} value={k}>{t}</MenuItem>)}</TextField>
            <TextField label="Bairro e cidade" required value={o.where} onChange={set('where')} slotProps={{ htmlInput: { maxLength: 120 } }} />
            <TextField label="Área em m² (opcional)" type="number" value={o.size} onChange={set('size')} />
          </Box>
        )} />
    </Page>
  );
}

export function Contact() {
  const { brand } = useCatalog();
  return (
    <Page title="Fale com a gente" width="lg">
      <Box sx={{ display: 'grid', gridTemplateColumns: { md: '1fr 1fr' }, gap: { xs: 4, md: 8 } }}>
        <Box sx={{ display: 'grid', gap: 1.5, alignContent: 'start', fontSize: '1.1rem' }}>
          {brand.whatsapp && <Box><Button variant="contained" startIcon={<WhatsApp />} href={whatsappUrl(brand.whatsapp, 'Olá! Vim pelo site.')} target="_blank" rel="noopener">Chamar no WhatsApp</Button></Box>}
          {brand.phone && <Link href={`tel:+55${brand.phone.replace(/\D/g, '')}`}>{brand.phone}</Link>}
          {brand.email && <Link href={`mailto:${brand.email}`}>{brand.email}</Link>}
          {brand.address && <span>{brand.address}</span>}
          {brand.hours && <Typography color="text.secondary">{brand.hours}</Typography>}
        </Box>
        <LeadForm source="contact" />
      </Box>
    </Page>
  );
}

export function Privacy() {
  const { brand } = useCatalog();
  const H = (props) => <Typography variant="h3" component="h2" sx={{ mt: 3, mb: 0.5 }} {...props} />;
  return (
    <Page title="Privacidade">
      <Box sx={{ maxWidth: '68ch' }}>
        <H>Que dados guardamos</H><Typography>Nome, telefone, e-mail e mensagem que você envia nos formulários, no assistente e no agendamento de visitas. Quem cria conta também guarda favoritos e buscas salvas.</Typography>
        <H>Para que usamos</H><Typography>Para responder ao seu contato, marcar visitas e mostrar imóveis de acordo com o que você procura. {brand.name} não vende esses dados.</Typography>
        <H>Quem tem acesso</H><Typography>A equipe da {brand.name}. O armazenamento é feito no Google Firebase. As fotos e os mapas são carregados de serviços externos, que recebem seu endereço IP.</Typography>
        <H>O que fica no seu navegador</H><Typography>Favoritos, comparação e a sessão de login. O site não usa cookies de publicidade.</Typography>
        <H>Seus direitos</H><Typography>Pela Lei Geral de Proteção de Dados (Lei 13.709/2018), você pode pedir acesso, correção ou exclusão dos seus dados {brand.email ? <>pelo e-mail <Link href={`mailto:${brand.email}`}>{brand.email}</Link></> : <>pela página de <Link component={RouterLink} to="/contato">contato</Link></>}.</Typography>
      </Box>
    </Page>
  );
}

export const NotFound = () => <Page title="Esta página não existe" intro="O endereço pode ter mudado."><Button component={RouterLink} to="/" variant="contained">Ir para o início</Button></Page>;
