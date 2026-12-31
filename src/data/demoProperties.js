import { photos } from './photos';

// Coordenadas aproximadas do bairro (o endereço exato nunca é inventado).
const B = {
  'Praia da Costa': ['Vila Velha', -20.3335, -40.2835], Itapuã: ['Vila Velha', -20.3535, -40.2915], Itaparica: ['Vila Velha', -20.3745, -40.3035],
  'Praia de Itaparica': ['Vila Velha', -20.3705, -40.3005], 'Centro de Vila Velha': ['Vila Velha', -20.3305, -40.2925], 'Jockey de Itaparica': ['Vila Velha', -20.3815, -40.3155],
  Glória: ['Vila Velha', -20.3335, -40.3115], 'Ponta da Fruta': ['Vila Velha', -20.5045, -40.3625], 'Barra do Jucu': ['Vila Velha', -20.4145, -40.3245],
  'Praia do Canto': ['Vitória', -20.2985, -40.2915], 'Jardim da Penha': ['Vitória', -20.2835, -40.2955], 'Mata da Praia': ['Vitória', -20.2795, -40.2895],
  'Jardim Camburi': ['Vitória', -20.2575, -40.2675], 'Enseada do Suá': ['Vitória', -20.3135, -40.2905], 'Santa Lúcia': ['Vitória', -20.3045, -40.2985],
  'Bento Ferreira': ['Vitória', -20.3155, -40.3045], 'Ilha do Boi': ['Vitória', -20.3105, -40.2805], 'Centro de Vitória': ['Vitória', -20.3195, -40.3375],
  Laranjeiras: ['Serra', -20.1955, -40.2555], Manguinhos: ['Serra', -20.1905, -40.1985], 'Morada de Laranjeiras': ['Serra', -20.1865, -40.2435], Jacaraípe: ['Serra', -20.1505, -40.1875],
  'Jardim América': ['Cariacica', -20.3455, -40.3565], 'Campo Grande': ['Cariacica', -20.3385, -40.3855],
  'Praia do Morro': ['Guarapari', -20.6515, -40.4875], 'Enseada Azul': ['Guarapari', -20.7025, -40.5305], 'Meaípe': ['Guarapari', -20.7375, -40.5425],
  'Aldeia Velha': ['Domingos Martins', -20.3625, -40.6585],
};

// [título, tipo, negócio, preço, condomínio, IPTU/ano, bairro, área, quartos, suítes, banheiros, vagas, ano, comodidades, destaque, descrição]
const s = 'for_sale'; const r = 'for_rent';
const ROWS = [
  ['Apartamento de 3 quartos a uma quadra do mar', 'apartment', s, 980000, 890, 2900, 'Praia da Costa', 112, 3, 1, 2, 2, 2016, 'balcony elevator security pool barbecue', 1, 'Sala em dois ambientes ligada à varanda com churrasqueira. A praia fica a uma quadra, e padaria, farmácia e escola se resolvem a pé.'],
  ['Cobertura duplex com piscina privativa', 'apartment', s, 2450000, 1650, 6800, 'Praia da Costa', 238, 4, 3, 5, 3, 2018, 'balcony elevator security pool barbecue airConditioning seaView', 1, 'O segundo piso é todo de lazer: piscina, deck e área gourmet com vista aberta para o mar. Embaixo, três suítes e um quarto reversível para escritório.'],
  ['Casa térrea com quintal gramado', 'house', s, 890000, 0, 1800, 'Itapuã', 180, 3, 1, 3, 3, 2009, 'barbecue petFriendly', 1, 'Casa de rua tranquila, com quintal nos fundos e espaço para construir uma piscina. Cozinha ampla e independente.'],
  ['Studio mobiliado perto da orla', 'apartment', r, 2600, 480, 700, 'Itapuã', 38, 1, 0, 1, 1, 2022, 'furnished elevator security gym airConditioning', 1, 'Pronto para morar: cama, armários, geladeira e ar-condicionado. O prédio tem lavanderia coletiva e coworking.'],
  ['Apartamento de 2 quartos com varanda', 'apartment', s, 520000, 560, 1300, 'Praia de Itaparica', 68, 2, 1, 2, 1, 2020, 'balcony elevator security pool gym', 0, 'Planta sem corredor perdido, com cozinha aberta para a sala. Sol da manhã nos dois quartos.'],
  ['Apartamento compacto para primeira compra', 'apartment', s, 298000, 320, 600, 'Jockey de Itaparica', 49, 2, 0, 1, 1, 2017, 'security barbecue', 0, 'Boa opção para sair do aluguel: condomínio baixo, vaga demarcada e ponto de ônibus na porta.'],
  ['Casa duplex em condomínio fechado', 'house', s, 1390000, 680, 3200, 'Jockey de Itaparica', 210, 4, 2, 4, 2, 2019, 'pool security barbecue petFriendly airConditioning', 1, 'Quatro quartos em cima, vida social embaixo. O condomínio tem portaria, quadra e parquinho.'],
  ['Sala comercial com recepção', 'commercial', r, 2200, 430, 900, 'Centro de Vila Velha', 42, 0, 0, 1, 1, 2012, 'elevator security airConditioning', 0, 'Sala dividida em recepção e dois consultórios, com copa e banheiro. Atende bem profissionais de saúde e advocacia.'],
  ['Loja de esquina com vitrine dupla', 'commercial', r, 7800, 0, 3100, 'Glória', 135, 0, 0, 2, 2, 2005, 'airConditioning', 0, 'Esquina no polo de moda da Glória, com vitrine para as duas ruas e mezanino para estoque.'],
  ['Casa de praia com varanda ampla', 'house', s, 640000, 0, 950, 'Ponta da Fruta', 150, 3, 1, 2, 3, 2003, 'barbecue petFriendly', 0, 'Para fim de semana ou para morar com calma. Varanda coberta em L e pomar pequeno nos fundos.'],
  ['Terreno plano perto da praia', 'land', s, 260000, 0, 480, 'Barra do Jucu', 300, 0, 0, 0, 0, 0, '', 0, 'Lote plano de 12 x 25 m, em rua calçada e com rede de água e energia na testada.'],
  ['Apartamento clássico de 4 quartos', 'apartment', s, 1680000, 1480, 5200, 'Praia do Canto', 186, 4, 2, 4, 2, 1998, 'balcony elevator security', 1, 'Cômodos generosos, como já não se faz: sala de três ambientes, copa separada e dependência completa. A dois quarteirões do Triângulo.'],
  ['Apartamento reformado com home office', 'apartment', r, 4900, 920, 1900, 'Praia do Canto', 84, 2, 1, 2, 1, 2006, 'elevator security airConditioning petFriendly', 1, 'Reforma recente com marcenaria sob medida e bancada de trabalho para duas pessoas. Aceita pets de pequeno porte.'],
  ['Apartamento perto da universidade', 'apartment', r, 2300, 520, 800, 'Jardim da Penha', 65, 2, 0, 1, 1, 1994, 'security petFriendly', 0, 'Prédio de três andares em rua arborizada. A Ufes e a orla de Camburi ficam perto o bastante para ir de bicicleta.'],
  ['Apartamento de 3 quartos com sol da manhã', 'apartment', s, 735000, 640, 1700, 'Jardim da Penha', 95, 3, 1, 2, 1, 2001, 'balcony elevator security', 0, 'Bem ventilado, com janelas nas duas fachadas. Cozinha e banheiros trocados há pouco tempo.'],
  ['Casa contemporânea com jardim e piscina', 'house', s, 3200000, 0, 9800, 'Mata da Praia', 380, 4, 4, 6, 4, 2015, 'pool barbecue airConditioning security petFriendly', 1, 'Pé-direito duplo na sala, panos de vidro para o jardim e quatro suítes. Rua com pouco movimento, a três quadras da praia.'],
  ['Apartamento com lazer completo', 'apartment', s, 615000, 710, 1500, 'Jardim Camburi', 78, 3, 1, 2, 2, 2019, 'balcony elevator security pool gym barbecue', 1, 'Condomínio com piscina, academia e salão. O apartamento tem duas vagas soltas e varanda com ponto de gás.'],
  ['Apartamento de 2 quartos com armários', 'apartment', r, 2500, 590, 900, 'Jardim Camburi', 62, 2, 1, 2, 1, 2013, 'balcony elevator security pool', 0, 'Quartos e cozinha com armários planejados. Supermercado e escola na mesma avenida.'],
  ['Apartamento com vista para a baía', 'apartment', s, 1490000, 1250, 4300, 'Enseada do Suá', 142, 3, 3, 4, 3, 2014, 'balcony elevator security pool gym seaView airConditioning', 1, 'Da varanda se vê a Terceira Ponte e o Convento da Penha. Três suítes, lavabo e depósito na garagem.'],
  ['Laje corporativa pronta para uso', 'commercial', r, 14500, 3200, 8900, 'Enseada do Suá', 260, 0, 0, 4, 6, 2016, 'elevator security airConditioning', 0, 'Piso elevado, forro e luminárias instalados. Comporta cerca de 35 estações e três salas de reunião.'],
  ['Conjunto de salas para clínica', 'commercial', s, 690000, 780, 2100, 'Santa Lúcia', 74, 0, 0, 2, 2, 2011, 'elevator security airConditioning', 0, 'Duas salas unidas com ponto de água em cada consultório. Prédio com maioria de clínicas e portaria com cadastro.'],
  ['Apartamento de 1 quarto com suíte', 'apartment', r, 3100, 650, 1000, 'Santa Lúcia', 50, 1, 1, 1, 1, 2021, 'balcony elevator security gym pool furnished', 0, 'Mobiliado e com enxoval de cozinha. Bom para quem chega à cidade a trabalho.'],
  ['Apartamento amplo perto da avenida', 'apartment', s, 870000, 860, 2300, 'Bento Ferreira', 128, 3, 1, 3, 2, 2004, 'balcony elevator security', 0, 'Sala de 32 m² e cozinha com copa. Saída fácil para a Leitão da Silva e para a ponte.'],
  ['Residência com deck sobre o mar', 'house', s, 5900000, 1900, 18500, 'Ilha do Boi', 520, 5, 5, 7, 5, 2012, 'pool security barbecue airConditioning seaView petFriendly', 1, 'Casa em três níveis, com deck, piscina de borda infinita e elevador interno. Bairro com acesso único e ronda.'],
  ['Sala no centro histórico', 'commercial', s, 145000, 290, 520, 'Centro de Vitória', 34, 0, 0, 1, 0, 1978, 'elevator', 0, 'Andar alto em edifício tradicional, perto do Porto e do Palácio Anchieta. Piso de taco preservado.'],
  ['Apartamento novo com varanda gourmet', 'apartment', s, 465000, 480, 1100, 'Morada de Laranjeiras', 70, 3, 1, 2, 1, 2023, 'balcony elevator security pool barbecue gym', 0, 'Nunca habitado, com varanda gourmet entregue pela construtora. O condomínio tem área para pets.'],
  ['Casa geminada com 3 quartos', 'house', r, 2400, 0, 780, 'Laranjeiras', 105, 3, 1, 2, 2, 2010, 'petFriendly barbecue', 0, 'Garagem coberta para dois carros e área de serviço separada. A avenida Central fica a cinco minutos.'],
  ['Galpão com pátio para caminhões', 'commercial', r, 18900, 0, 9400, 'Laranjeiras', 900, 0, 0, 3, 10, 2008, 'security', 0, 'Pé-direito de 8 m, doca, escritório no mezanino e pátio de manobra. Perto da BR-101.'],
  ['Casa de vila a passos da praia', 'house', s, 780000, 0, 1400, 'Manguinhos', 140, 3, 2, 3, 2, 2007, 'barbecue petFriendly', 1, 'Clima de vila de pescadores, com redário e chuveirão para voltar da praia. Duas suítes no andar de cima.'],
  ['Terreno de esquina em Jacaraípe', 'land', s, 185000, 0, 390, 'Jacaraípe', 360, 0, 0, 0, 0, 0, '', 0, 'Esquina de 15 x 24 m, com muro em dois lados. Uso residencial ou comercial, sujeito a consulta na prefeitura.'],
  ['Casa com ponto comercial na frente', 'house', s, 430000, 0, 890, 'Jardim América', 165, 3, 0, 2, 1, 1996, 'petFriendly', 0, 'A loja tem entrada própria e já foi salão de beleza. Atrás, casa de três quartos com terraço.'],
  ['Apartamento em frente à estação', 'apartment', s, 239000, 260, 480, 'Campo Grande', 52, 2, 0, 1, 1, 2011, 'security', 0, 'No centro comercial de Cariacica, com ônibus para toda a Grande Vitória. Baixo custo de condomínio.'],
  ['Apartamento frente mar em Guarapari', 'apartment', s, 720000, 750, 1900, 'Praia do Morro', 92, 3, 1, 2, 1, 2008, 'balcony elevator security furnished seaView', 1, 'Vendido com os móveis. Bom histórico de aluguel de temporada e varanda de frente para a areia.'],
  ['Casa de veraneio com piscina', 'house', s, 1850000, 520, 4100, 'Enseada Azul', 290, 5, 3, 5, 4, 2013, 'pool barbecue security airConditioning seaView petFriendly', 1, 'Condomínio com trilha para a praia. Cinco quartos, área gourmet integrada e vista desimpedida.'],
  ['Lote com vista em Meaípe', 'land', s, 340000, 210, 520, 'Meaípe', 420, 0, 0, 0, 0, 0, 'seaView security', 0, 'Lote em aclive suave dentro de condomínio, ideal para casa em dois níveis com vista.'],
  ['Chácara na serra com pomar', 'farm', s, 1150000, 0, 640, 'Aldeia Velha', 12000, 4, 2, 4, 6, 2010, 'pool barbecue petFriendly', 1, 'Casa de quatro quartos com lareira, pomar formado, lago pequeno e casa de caseiro. Clima ameno o ano todo.'],
];

const slug = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const count = {};
const take = (k) => { count[k] = count[k] ?? 0; return photos[k][count[k]++ % photos[k].length]; };
// Capas sem repetição: apartamento abre pela sala ou pela fachada, casa pela fachada.
const covers = { house: [...photos.casa], land: photos.terreno.slice(0, 5), farm: ['https://images.unsplash.com/photo-1480074568708-e7b720bb3f09'], commercial: [...photos.escritorio], apartment: photos.sala.flatMap((x, i) => (photos.predio[i] ? [x, photos.predio[i]] : [x])) };

function gallery(type) {
  const cover = covers[type].shift();
  const rest = {
    apartment: ['sala', 'cozinha', 'quarto', 'banheiro', 'varanda', 'predio'],
    house: ['sala', 'cozinha', 'quarto', 'banheiro', 'varanda'],
    commercial: ['escritorio', 'escritorio', 'predio'],
    land: ['terreno', 'terreno', 'terreno'],
    farm: ['sala', 'cozinha', 'quarto', 'terreno'],
  }[type].map(take);
  return [...new Set([cover, ...rest])];
}

export const demoProperties = ROWS.map(([title, type, status, price, condominiumFee, iptu, neighborhood, area, bedrooms, suites, bathrooms, parkingSpots, yearBuilt, am, featured, description], i) => {
  const [city, lat, lng] = B[neighborhood];
  const jitter = (n) => (((i * n) % 11) - 5) * 0.0005;
  const amenities = Object.fromEntries(am.split(' ').filter(Boolean).map((k) => [k, true]));
  return {
    id: `demo-${String(i + 1).padStart(2, '0')}-${slug(title)}`.slice(0, 70),
    code: `D${String(i + 1).padStart(3, '0')}`,
    title, type, status, price, condominiumFee, iptu, neighborhood, city, state: 'ES', area,
    bedrooms, suites, bathrooms, parkingSpots, ...(yearBuilt ? { yearBuilt } : {}), ...amenities,
    ...(i % 9 === 4 ? { previousPrice: Math.round((price * 1.06) / (price > 1e5 ? 1000 : 10)) * (price > 1e5 ? 1000 : 10) } : {}),
    description, featured: Boolean(featured), published: true, demo: true,
    lat: +(lat + jitter(7)).toFixed(5), lng: +(lng - Math.abs(jitter(3))).toFixed(5),
    images: gallery(type), video: '', virtualTour: '',
  };
});
