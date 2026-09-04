# Quick Change — Owlbear Rodeo

Extensão GM-only para trocar rapidamente a imagem de tokens usando imagens já salvas na biblioteca do Owlbear Rodeo.

## Como funciona

1. O mestre seleciona um token na camada **CHARACTER**.
2. No menu do token aparece **Quick Change** somente para `GM`.
3. Clique em **Adicionar da biblioteca** para abrir o seletor nativo de imagens do Owlbear.
4. Selecione uma ou várias imagens uma única vez.
5. Depois disso elas ficam salvas na metadata do token e basta clicar na miniatura para trocar.

A extensão tenta preservar posição, rotação e o tamanho visual do token ao trocar a imagem.

## Rodar localmente

```bash
npm install
npm run dev
```

No Owlbear Rodeo, adicione a extensão usando:

`http://localhost:5173/manifest.json`

## Build

```bash
npm run build
```

Publique o conteúdo da pasta `dist/` em um host HTTPS (GitHub Pages, Vercel, Netlify, Cloudflare Pages etc.) e use:

`https://SEU-ENDERECO/manifest.json`

## Segurança / acesso

- O item de menu usa `roles: ["GM"]`.
- As ações também verificam `OBR.player.getRole()` antes de alterar o token.
- As formas são gravadas em uma chave namespaced na `metadata` do próprio token.

## Limitação importante

As formas guardam o `ImageContent` retornado pelo seletor nativo do Owlbear. Se o Owlbear alterar futuramente a política/vida útil das URLs compartilhadas pela Assets API, pode ser necessário adaptar a persistência.
