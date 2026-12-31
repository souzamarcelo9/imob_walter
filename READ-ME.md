# Site imobiliário

React 19, Vite, MUI e Firebase. Requer Node 22.12 ou mais novo.

## Ver agora, sem banco

    npm install
    npm run dev

Sem `.env`, o site abre em modo demonstração em http://localhost:3000, com 36 imóveis.
Em **Entrar**, use **Abrir o painel de teste**.

## Colocar no ar no jads-apps

1. **Regras do Firestore.** No Console, abra Firestore > Regras, guarde uma cópia do que está publicado e compare
   com o arquivo que você me enviou. Se forem iguais, cole o `firestore.rules` inteiro e publique.
   Se alguém mudou algo depois, leve a mudança para este arquivo antes.
2. **Regras do Storage.** O Storage também tem um único arquivo de regras por projeto. Copie só o bloco de
   `storage.rules.trecho` para dentro das regras atuais. Na primeira vez, o Console pede para liberar o acesso
   do Storage ao Firestore: aceite. Sem isso, o cadastro funciona com endereço de imagem, mas não com envio de foto.
3. **Authentication.** Ative E-mail/senha e Google (se ainda não estiverem) e inclua o domínio do site em
   Configurações > Domínios autorizados.
4. **`.env`.** Copie `.env.example` para `.env` e preencha com os dados do jads-apps. Os nomes `REACT_APP_*` são os mesmos de antes.
5. **Primeiro administrador.** Rode o site, crie sua conta e copie o código de acesso no fim de **Minha conta**.
   No Console, crie o documento `imobiliaria/leal-imoveis/staff/SEU_CODIGO` com dois campos de texto:
   `role` = `admin` e `name` = seu nome. Atualize a página e abra o Painel.
6. **Dados.** Em Painel > Configurações, preencha nome, WhatsApp, CRECI e cores, salve e clique em
   **Carregar imóveis ilustrativos**.
7. **Publicar o site** em um endereço próprio, sem tocar nos sites dos outros apps:

       npx firebase-tools login
       npx firebase-tools hosting:sites:create NOME-DO-SITE
       npx firebase-tools target:apply hosting imobiliaria NOME-DO-SITE
       npm run build
       npx firebase-tools deploy --only hosting:imobiliaria

`firebase.json` só contém hospedagem, de propósito: um deploy daqui nunca sobrescreve regras ou índices dos outros apps.
O site também não precisa de nenhum índice composto.

## Um cliente novo

Escolha outro ID em `REACT_APP_IMOB_ID` (ex.: `casa-nova`), crie outro site de hospedagem e repita os passos 5 a 7.
Os dados ficam em `imobiliaria/{ID}/...`, isolados. O administrador de uma imobiliária não acessa outra.

## Onde ficam os dados

| Caminho em `imobiliaria/{ID}` | Conteúdo | Quem lê |
|---|---|---|
| (documento) | Nome, contato, cores | Todos |
| `properties` | Imóveis | Todos, só os publicados |
| `properties/{id}/private` | Proprietário, endereço, comissão | Equipe |
| `leads` | Contatos recebidos | Equipe |
| `visits` | Visitas | Equipe e o próprio cliente |
| `slots` | Horários ocupados, sem dado pessoal | Todos |
| `clients` | Favoritos e buscas salvas | O próprio cliente |
| `staff` | Administradores e corretores | Equipe |
| `metrics` | Visualizações | Equipe |

Corretor edita só os próprios imóveis; administrador faz tudo. Toda a equipe vê todos os leads.

## Testes

    npm test               # busca, assistente, financiamento e dados de exemplo
    npm run test:regras    # 145 casos no emulador oficial do Firestore (precisa de Java 21+)

## Limites conhecidos

- A vitrine lê todos os imóveis publicados a cada visita, com cache de 10 minutos por aba. É simples e barato até cerca
  de mil imóveis por imobiliária. Acima disso, vale passar para busca paginada.
- O assistente segue regras, não é IA generativa: não tem custo por mensagem e só responde sobre a busca.
- Nenhum e-mail ou WhatsApp é enviado sozinho. Os leads aparecem no painel.
- O mapa usa o servidor público do OpenStreetMap, adequado para pouco tráfego.
- O texto de privacidade é um modelo. Peça revisão jurídica antes de abrir ao público.
- As fotos ilustrativas são do Unsplash, com autores em `src/data/photos.js`.
