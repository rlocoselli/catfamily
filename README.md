# CatFamily — AUDELA Apps

Versão web 0.8.2. PWA local-first com modo sem conta e contas opcionais com backup PostgreSQL. O modo local funciona sem serviços externos. Projeto preparado para evolução com Codex. Inclui um APK Android de teste local; ainda não é um MVP completo validado em aparelho real.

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
npm run check:types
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
O aplicativo registra observações do proprietário, não emite diagnóstico nem prescrição. Lembretes são apenas visuais no app nesta versão, não alarmes Android. Backup JSON não criptografado. Contas e backup PostgreSQL são opcionais; uploads ocorrem somente após ativar o backup. Sem compras ou rastreamento. Consulte STATUS.md antes de usar como ferramenta de cuidado real.

## Docker e PostgreSQL

```sh
node tools/setup-deployment.mjs
SESSION_COOKIE_SECURE=false CATFAMILY_PORT=8081 docker compose up -d --build --wait
```

Abra **http://127.0.0.1:8081/apps/web/**. Aplicação, API e PostgreSQL iniciam em conjunto, com conexão e criação das tabelas automáticas. Em **Perfil → Backup PostgreSQL**, ative o backup e guarde a chave de recuperação: as próximas gravações serão enviadas automaticamente, mantendo o uso offline. Dados existentes não são enviados antes dessa escolha.

O banco usa volume persistente; não execute `docker compose down -v` para atualizar. Veja [deployment/README.md](deployment/README.md) para HTTPS, recuperação em outro navegador, conflitos, backups e operação.

## Contas

Em Perfil, crie sua conta com email e senha (12–128 caracteres) e guarde o código de recuperação. É possível entrar, sair, alterar a senha e recuperar o acesso com esse código. Não há envio de email nesta versão. Os dados de cada conta ficam separados do modo sem conta; backups antigos podem ser vinculados explicitamente. Para publicação HTTPS mantenha `SESSION_COOKIE_SECURE=true`; `false` serve somente para testes HTTP em localhost.

## Relatórios no celular

Abra **Início → Ver relatórios** ou **Estatísticas → Ver relatórios**. Escolha gato, tipo e período; confira a prévia e baixe HTML/CSV, imprima/salve PDF pelo navegador ou compartilhe um resumo quando o aparelho oferecer essa opção. Observações pessoais ficam excluídas até você marcar a opção. A prévia limita a lista a 50 entradas; downloads e impressão incluem todas. As imagens do Miko e os relatórios funcionam offline após ativação do cache.

## Novos fluxos mobile

Cuidados → Agenda e Álbum/documentos. Perfil → Perfil completo, Finanças e Família. Relatórios → seleção de registros, observações/arquivos opcionais e Baixar PDF. Cada horário de medicamento exige confirmação própria; nenhum lembrete confirma uma administração.

Finanças separa EUR/BRL/USD/GBP/CHF/CAD e permite orçamento e plano mensal com registro explícito das despesas. Família requer conta e API do Compose: cria uma cópia dos cuidados do gato selecionado, com convites privados de uso único, cuidadores/leitores e histórico compartilhado. Mudanças locais posteriores não são sincronizadas automaticamente.

Para compilar e entender as limitações do APK, consulte [docs/ANDROID.md](docs/ANDROID.md). Notificações nativas continuam desativadas até testes em aparelho real. O APK atual funciona localmente; contas e família online estão no site com API.

## Google e materiais para publicação

Login Google opcional na web/API: veja [docs/GOOGLE-LOGIN.md](docs/GOOGLE-LOGIN.md). O domínio informado é https://catfamily.audeladedonnees.fr; a ativação aguarda um Client ID do publicador. O APK local não oferece login Google nativo.

O pacote [publishing/google-play/README.md](publishing/google-play/README.md) reúne textos, ícones, banners, capturas candidatas, fontes, política em rascunho e etapas do titular. O ZIP local inclui um AAB não assinado; binários não são versionados no Git. Não é uma publicação automática ou uma declaração de aprovação da loja.

## Privacidade e proteção de dados

Política em seis idiomas acessível por Perfil e pelos diálogos do aplicativo, também em HTML estático sem login/JavaScript. [Minuta pt-BR](docs/legal/PRIVACY-pt-BR.md), [inventário e atendimento LGPD/RGPD](docs/legal/DATA-PROTECTION-OPERATIONS.md) e [identificação/pendências](docs/legal/publisher.json). Regerar páginas com `npm run build:privacy`; validar com `npm run test:privacy`. Contato informado: admin@audeladedonnees.fr, Grenoble/França; hospedagem declarada na Europa. Razão social/endereço completo, operador/países, bases e retenção precisam de aprovação operacional. Não há certificação de conformidade nem deploy automático.

## Android enviado à produção — 02/12/2026

AAB/APK 0.8.1 assinados e versão enviada à análise de produção no Google Play, em 178 países/regiões. Ainda depende das verificações e aprovação do Google; não foi observado como disponível publicamente. Veja docs/ANDROID.md e publishing/google-play/RELEASE-AUDIT.json. A chave de upload fica fora do projeto em ~/.local/share/catfamily/signing; guarde backup seguro com o titular. O contato/política públicos estão configurados, com a minuta legal ainda identificada como tal e QA físico pendente.
