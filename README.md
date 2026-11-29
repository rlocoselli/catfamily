# CatFamily — AUDELA Apps

Versão web 0.2.1. PWA local-first, sem dependências de execução, sem conta, sem serviços externos. Projeto preparado para evolução com Codex. Não é APK nem MVP completo.

## Executar no PC

Na pasta extraída `catfamily`, com Python 3 instalado:

```sh
python3 -m http.server 8080 --bind 127.0.0.1
```

Windows: `py -3 -m http.server 8080 --bind 127.0.0.1`.
Abra **http://127.0.0.1:8080/apps/web/** no Chrome/Chromium. Não abra index.html por file://. Depois da primeira carga bem-sucedida e ativação do service worker, o shell foi projetado para recarregar offline. A instalação PWA depende do navegador. Abas com esta versão rejeitam gravações desatualizadas. Se houver conflito, copie seu rascunho e recarregue. Feche abas de versões antigas. Não apague dados do navegador; exporte backups periodicamente.

## Testar e gerar build

Node.js 22 ou superior e Python 3:

```sh
npm ci
npm run check
npm test
npm run build
npm run test:mobile
```

O build está em `dist/`, sem dependências externas de execução. Para testar o pacote: `python3 -m http.server 8080 --bind 127.0.0.1 --directory dist`. Preserve host, porta e perfil do navegador para acessar os dados locais existentes.

O teste mobile usa Playwright: instale Chromium com `npx playwright install chromium` se necessário. O smoke original usa `python3 -m pip install playwright`, `python3 -m playwright install chromium` e `python3 tests/browser_smoke.py`. As ferramentas instaladas nesta máquina estão documentadas em `docs/LOCAL-TOOLS.md`; os resultados reais estão em `docs/STATUS.md`.

## Continuar no Codex

Abra a pasta como repositório. Leia `AGENTS.md`, `SPECIFICATION.md`, `ROADMAP.md`, `docs/STATUS.md`. As skills do repositório estão em `.agents/skills/`. Prompt sugerido:

> Leia AGENTS.md e as skills relevantes. Inspecione e teste a versão atual. Implemente a próxima etapa do ROADMAP.md: migração incremental para Vue 3, TypeScript, Vite e preparação Capacitor Android, preservando dados e funcionalidades. Instale apenas versões compatíveis. Não simule integrações. Execute os testes e documente os resultados reais. Faça uma etapa por vez.

## Privacidade e limites
O aplicativo registra observações do proprietário, não emite diagnóstico nem prescrição. Lembretes são apenas visuais no app nesta versão, não alarmes Android. Backup JSON não criptografado. Nenhuma transmissão de dados pessoais implementada. Sem conta, compras, servidor ou rastreamento. Consulte STATUS.md antes de usar como ferramenta de cuidado real.

## Docker

```sh
docker compose up -d --build
```

Acesse **http://127.0.0.1:8080/apps/web/**. Se a porta estiver ocupada, use `CATFAMILY_PORT=8081 docker compose up -d --build`. O contêiner serve somente a PWA; os registros continuam no navegador. Para HTTPS, proxy, backup ao trocar de domínio e operação, consulte [deployment/README.md](deployment/README.md).
