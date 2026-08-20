# PG Clinic Odontologia — site

Site estático (HTML + CSS + JS puro). Sem build, sem dependências.

## Publicar no GitHub Pages

1. Crie um repositório novo e envie todos os arquivos desta pasta na raiz.
2. No repositório: **Settings → Pages → Source: Deploy from a branch → main / (root)**.
3. Em poucos minutos o site fica no ar em `https://SEU-USUARIO.github.io/NOME-DO-REPO/`.

Para domínio próprio depois: adicionar o domínio em Settings → Pages → Custom domain
e criar um arquivo `CNAME` na raiz com o domínio.

## Estrutura

```
index.html                  Home
harmonizacao-facial.html    Página de tratamento — Dra. Luiza
odontologia-estetica.html   Página de tratamento — Dra. Larissa
assets/css/style.css        Estilos (design tokens no topo, em :root)
assets/js/whatsapp.js       Assistente de agendamento
assets/js/main.js           Parallax, scroll reveal, slider antes/depois
assets/img/                 Imagens
```

## Como mudar os serviços e os WhatsApps

Tudo fica em `assets/js/whatsapp.js`, no topo do arquivo:

- `MEDICAS` — nome e número de cada médica (formato: 55 + DDD + número).
- `SERVICOS` — lista de tratamentos. Cada item tem `medica` (quem recebe a mensagem)
  e `area` (`harmonizacao`, `odontologia` ou `ambos`, usado para filtrar por página).

Para mudar o texto da mensagem enviada, edite a função `montarMensagem()`.

## Pendências antes de publicar

Busque por estes marcadores nos arquivos HTML:

- `TODO:ENDERECO` — endereço físico completo da clínica
- `TODO:CRO-LARISSA` — número do CRO da Dra. Larissa Gomes
- `TODO:DEPOIMENTOS` — os 3 depoimentos da home são placeholders neutros
- `TODO:DOMINIO` — a tag canonical e o schema apontam para um domínio ainda inexistente

## Observações

- As imagens `caso-0X-antes/depois` foram recortadas dos posts originais do Instagram.
  O arquivo `_logo-original-cartao.jpg` é a foto do cartão de visitas guardada como
  referência da marca; o logo usado no site é um SVG inline (procure por `<svg viewBox="0 0 140 130"`).
- Todas as galerias trazem o aviso legal de que resultados são individuais.
