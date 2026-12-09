# Quick Change — Owlbear Rodeo

Extensão GM-only para trocar rapidamente a imagem de qualquer imagem colocada na cena do Owlbear Rodeo.

## Tipos compatíveis

- Mapas (MAP)
- Objetos e cenários (PROP)
- Montarias (MOUNT)
- Personagens e criaturas (CHARACTER)
- Anexos e efeitos (ATTACHMENT)
- Notas com imagem (NOTE)

## Como funciona

1. O mestre seleciona uma imagem na cena, em qualquer uma das categorias compatíveis.
2. No menu do elemento aparece **Quick Change** somente para `GM`.
3. Clique em **Adicionar da biblioteca** para abrir o seletor nativo do Owlbear na categoria correspondente ao elemento selecionado.
4. Selecione uma ou várias imagens uma única vez.
5. Depois disso elas ficam salvas na metadata daquele elemento e basta clicar na miniatura para trocar.

A extensão tenta preservar posição, rotação e tamanho visual ao trocar a imagem. Cada mapa, objeto, montaria, personagem, anexo ou nota mantém sua própria lista de formas salvas.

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
- As ações também verificam `OBR.player.getRole()` antes de alterar a imagem.
- As formas são gravadas em uma chave namespaced na metadata do próprio elemento.

## Limitação

A extensão troca imagens de elementos do tipo `IMAGE`. Elementos nativos que não são imagens (por exemplo, desenhos vetoriais, formas, textos soltos ou a cena inteira) não têm uma imagem substituível por este mecanismo.
