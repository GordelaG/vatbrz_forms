# VATBRZ | Forms (Feedback ATC)

![VATSIM Brasil — Feedback ATC](public/assets/og-pt-br.png)

Sistema estático (SSG) independente para os formulários oficiais da divisão brasileira da VATSIM, seguindo a identidade visual limpa do `vatbrz_link` e a arquitetura de validação, revisão e envio direto do formulário de reporte ATC do `vatbrz_web`, pronto para publicação automática no GitHub Pages.

## Configuração do formulário

O destino do Google Forms, os IDs dos campos (`entry.*`), `pageHistory` e os links externos ficam centralizados em [`forms.config.json`](forms.config.json), e o catálogo oficial de posições ATC (extraído dos sector files EuroScope da VATBRZ) fica em [`atc-positions.json`](atc-positions.json) na raiz do repositório.

- O envio é feito diretamente pelo navegador em um único `POST` (`mode: "no-cors"`, timeout de 15 s, sem reenvio automático) após etapa obrigatória de revisão.
- Os dados de identificação (CID, nome e e-mail) só ficam salvos no navegador do usuário (`localStorage`) se ele clicar em salvar — nada é armazenado em servidor.
- A suíte de testes unitários valida todos os campos, posições ATC, armazenamento local e o mapeamento com `fetch` mockado, nunca enviando registros reais.

## Idiomas e detecção automática (Brasil vs. exterior)

- Ao abrir a raiz (`/`), a página detecta automaticamente se o visitante está no Brasil (`country === "BR"` via GeoIP, com fallback pelos fusos horários brasileiros e idioma `pt-BR`):
  - **No Brasil**: redireciona para `/pt-br/`
  - **Fora do Brasil**: redireciona para `/en/`
- Também é possível alternar manualmente pelo botão **EN / PT** no canto superior direito ou acessar `/pt-br/` e `/en/` diretamente (ou usar `/?lang=en` / `/?lang=pt-br`).

## Começar localmente

Requisitos: Node.js **22+** e npm.

```sh
npm ci
npm run dev
```

Abra [http://localhost:3000/vatbrz_forms/](http://localhost:3000/vatbrz_forms/) (ou diretamente `/vatbrz_forms/pt-br/` e `/vatbrz_forms/en/`).

## Comandos

| Comando | Finalidade |
| --- | --- |
| `npm run dev` | Servidor local de desenvolvimento com Webpack |
| `npm run build` | Exportação estática (SSG) para `out/` |
| `npm run typecheck` | Verificação de tipos (`tsc --noEmit`) |
| `npm run lint` | ESLint |
| `npm test` | Testes unitários (dicionários, geo-idioma, calendário/UTC e reporte ATC) |

## Deploy no GitHub Pages

O workflow [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) executa `typecheck`, `lint`, `test` e `build` a cada push em `main` ou `master` (ou disparo manual) e publica `out/` no GitHub Pages.

- No repositório no GitHub, em **Settings > Pages**, selecione **Source: GitHub Actions**.
- O workflow detecta automaticamente `base_path` e `origin`, funcionando tanto em `https://<usuario>.github.io/vatbrz_forms/` quanto em domínio próprio.

## Stack

Next.js 16.2.10 (`output: "export"`) · React 19.2.4 · TypeScript 5 · Ubuntu Sans / Ubuntu Sans Mono · GitHub Pages.
