# Ciclos GOPH

Monta a lista de presença dos ciclos em empresas aliadas e deixa a mensagem pronta para o WhatsApp.

Roda só no navegador, sem servidor. O ciclo em andamento fica salvo no navegador de quem preenche e não aparece para outras pessoas. "Novo ciclo" apaga o anterior.

O rosto de cada nick vem do imager do Habbo (`www.habbo.com.br`), que recebe os nicks da lista.

## Estrutura

- `src/actions.ts`: tudo o que se pode fazer com o ciclo.
- `src/cycle.ts`: presença, avisos e formato da mensagem.
- `src/allies.ts`: lista de aliadas homologadas.
- `public/aliadas/`: emblema de cada aliada, com a sigla no nome (`PHS.png`). Sem o arquivo, aparece um escudo neutro.

## Rodar no computador

```
npm install
npm run dev
```

Abra http://localhost:5173. `npm test` roda os testes.

## Publicar no Cloudflare Pages

- **Por repositório Git:** crie um projeto do Pages com o comando de build `npm run build` e a pasta de saída `dist`.
- **Por upload:** rode `npm run build` e envie a pasta `dist`.
