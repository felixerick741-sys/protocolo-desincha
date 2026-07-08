# Protocolo Desincha — App

App do protocolo de 7 dias, pronto para rodar e publicar.

## 1. Instalar as ferramentas (só na primeira vez)

Você precisa ter o **Node.js** instalado no computador.
- Baixe em: https://nodejs.org (escolha a versão "LTS")
- Instale normalmente, como qualquer programa

Pra checar se deu certo, abra o terminal (Prompt de Comando no Windows, ou Terminal no Mac) e digite:
```
node -v
```
Se aparecer um número de versão (ex: v20.11.0), está tudo certo.

## 2. Rodar o projeto no seu computador

1. Extraia a pasta `protocolo-desincha-app` em algum lugar do seu computador
2. Abra o terminal DENTRO dessa pasta (no Windows: entre na pasta, clique com botão direito e "Abrir no Terminal"; no Mac: arraste a pasta pro ícone do Terminal)
3. Digite:
```
npm install
```
Isso baixa tudo que o projeto precisa (pode demorar 1-2 minutos).

4. Depois digite:
```
npm run dev
```
Isso abre um link tipo `http://localhost:5173` — cole no navegador e veja seu app rodando de verdade no computador.

Se estiver tudo certo, pode fechar esse terminal (Ctrl+C) e ir pro próximo passo.

## 3. Publicar (deploy) na Vercel

1. Crie uma conta em https://vercel.com (pode entrar com GitHub, Google ou e-mail)
2. Crie uma conta em https://github.com se ainda não tiver
3. No GitHub, crie um repositório novo (botão verde "New")
4. Suba os arquivos do projeto pra esse repositório. O jeito mais simples:
   - No site do GitHub, dentro do repositório, clique em "uploading an existing file"
   - Arraste TODOS os arquivos e pastas do projeto (`src`, `public`, `package.json`, `vite.config.js`, `index.html`)
   - Clique em "Commit changes"
5. Volte na Vercel, clique em "Add New Project", escolha o repositório que você acabou de criar
6. A Vercel detecta automaticamente que é um projeto Vite — não precisa mudar nada, só clicar em "Deploy"
7. Em 1-2 minutos, você recebe um link tipo `protocolo-desincha.vercel.app` — esse é o link real do seu app

## 4. Colocar seu próprio domínio (opcional)

Se você já tem um domínio no Registro.br:
1. Na Vercel, entre no projeto → aba "Settings" → "Domains"
2. Digite seu domínio (ex: `app.seusite.com.br`)
3. A Vercel mostra um registro DNS pra você colocar no painel do Registro.br
4. Depois de propagar (pode levar algumas horas), seu app fica no seu próprio domínio

## 5. Como o cliente "instala" o app

Sem precisar de loja de aplicativo:
- **Android (Chrome)**: ao abrir o link, aparece um aviso "Adicionar à tela inicial" — ou o menu (⋮) → "Instalar app"
- **iPhone (Safari)**: abrir o link → tocar no botão de compartilhar → "Adicionar à Tela de Início"

Depois disso, o ícone fica na tela do celular como qualquer outro app, abre em tela cheia, sem barra do navegador.

## Sobre os dados salvos

O progresso da pessoa (tarefas marcadas, água bebida) fica salvo no navegador dela mesma (`localStorage`), sem precisar de login ou banco de dados. Isso quer dizer:
- Funciona offline depois de aberto uma vez
- Se a pessoa limpar os dados do navegador ou trocar de celular, o progresso reinicia
- Para ter conta de usuário de verdade (login, sincronizar entre aparelhos), o próximo passo seria integrar com Supabase — me chama quando quiser evoluir pra isso

## Personalizar depois

- Ícone do app: troque os arquivos `public/icon-192.png` e `public/icon-512.png` por um logo seu (mesmo tamanho em pixels)
- Cores e textos: tudo está em `src/App.jsx`
- Nome do app: mude em `vite.config.js` (campo `manifest.name`) e em `index.html`
