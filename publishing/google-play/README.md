# Estado em 02/12/2026

A versão 0.8.1 (versionCode 4), assinada, foi enviada à faixa de produção em 178 países/regiões. O Console confirma Changes in review; o app ainda não foi observado como publicado. Ficha padrão pt-BR com ícone, banner e sete capturas foi salva e enviada. As 42 capturas e seis textos/notas estão no pacote para demais localizações; não foram todos adicionados como localizações da ficha no Console.

Artefatos atuais: artifacts/catfamily-0.8.1-signed.aab e artifacts/catfamily-0.8.1-signed.apk. O arquivo 0.8.0-unsigned é histórico. A chave/senha ficam em ~/.local/share/catfamily/signing, fora do projeto, Git, servidor de preview e ZIP. O titular deve guardar backup seguro dessas credenciais.

Política pública agora responde HTTP 200: https://catfamily.audeladedonnees.fr/apps/web/privacy.html. O texto ainda contém aviso de minuta. Não houve certificação de conformidade nem teste físico de Android. Ver RELEASE-AUDIT.json e VALIDATION.json para estados reais.

---

# CatFamily — pacote para Google Play

Materiais preparados para a **edição Android local 0.8.0**, pacote `com.audela.catfamily`, versionCode `3`. Nada foi enviado à Google Play. O AAB é fornecido em `artifacts/` dentro do ZIP local (binários não são versionados no Git). O AAB de handoff é **não assinado** e não é um arquivo pronto para produção sem as etapas abaixo.

## O que usar

| Material | Local |
|---|---|
| Ícone 512 × 512, PNG RGBA | `artwork/icon-512.png` |
| Banners localizados 1024 × 500, JPEG | `fastlane/metadata/android/<locale>/images/featureGraphic.jpg` |
| 7 capturas por idioma, 1080 × 1920, JPEG | `fastlane/metadata/android/<locale>/images/phoneScreenshots/` |
| Título, descrição curta/completa | `fastlane/metadata/android/<locale>/*.txt` |
| Notas de versão | `fastlane/metadata/android/<locale>/changelogs/3.txt` |
| Textos alternativos sugeridos | `fastlane/metadata/android/<locale>/image-alt-text.json` |
| Visão geral das telas | `artwork/contact-sheet-<locale>.jpg` |
| Fontes e prompts | `source/` e `listings.json` |
| Política de privacidade para revisar | `PRIVACY-POLICY-DRAFT-pt-BR.md`, `PRIVACY-POLICY-DRAFT-en-US.md` |
| Avaliação da declaração de dados | `DATA-SAFETY-REVIEW.md` |
| Itens e dados do publicador | `PUBLISHING-CHECKLIST.md`, `OWNER-INPUTS.json` |
| Proveniência das capturas | `CAPTURE-PROVENANCE.json` |
| Integridade dos arquivos | `ASSET-MANIFEST.json` e `VALIDATION.json` |

Idiomas da ficha: pt-BR, en-US, fr-FR, es-ES, it-IT, de-DE. Os títulos têm no máximo 30 caracteres, descrições curtas no máximo 80 e completas no máximo 4.000, conforme os limites oficiais verificados em 30/11/2026. O layout também segue a estrutura de metadados do fastlane Supply; os textos alternativos são auxiliares para preenchimento manual, não um campo extra de upload Supply.

## Capturas e uso correto

As 42 telas mostram a interface real do projeto, renderizada no Chromium a 360 × 640 CSS px, DPR 3. Não são mockups de interface ou fotografias de um Android físico. São **candidatas de loja**: compare-as com a build assinada num aparelho antes de subir. Não mostram navegador, aparelhos falsos, recursos de conta exclusivos da web ou notificações em segundo plano. A foto de Luna e os registros são fictícios, criados para demonstração; as quantidades não são recomendações de alimentação ou tratamento.

A arte nova de Miko e a foto demonstrativa foram geradas com a ferramenta integrada de imagens, com prompts e procedência preservados em `source/`. O ícone deriva da marca vetorial existente. Os banners são layouts HTML/CSS determinísticos com texto localizado e ilustração; a interface do aplicativo nunca foi gerada por IA. Os contact sheets são para revisão, não para upload como screenshots.

## Texto sugerido da ficha principal

**Título:** CatFamily: Diário dos gatos

**Descrição curta:** Cuidados, fotos, despesas e relatórios dos seus gatos em um diário offline

A descrição completa está pronta em `fastlane/metadata/android/pt-BR/full_description.txt`.

A ficha descreve somente recursos disponíveis na edição Android local: registros, tarefas, agenda, fotos/documentos, gráficos, PDF, finanças e backups manuais. Não promete login Google nativo, backup automático, sincronização familiar, alarmes em segundo plano, diagnóstico ou prescrição. O login Google preparado para a web é separado e depende de um Client ID; veja `../../docs/GOOGLE-LOGIN.md` no repositório (ou o guia copiado no ZIP).

## Antes de publicar

1. Preencher nome legal, email público e URL da política em `OWNER-INPUTS.json`. A marca AUDELA Apps e o domínio foram mantidos; não foi inventado um contato.
2. Finalizar e hospedar a política em uma página HTTPS pública e acessível, e disponibilizá-la dentro do app. Os arquivos fornecidos são rascunhos, com campos claramente marcados.
3. Revisar a declaração Data safety para o binário assinado exato e seus SDKs. Não copiar as respostas da edição web com contas.
4. Validar o APK/AAB no aparelho: abertura, persistência, modo avião, seleção de arquivos, exportação/compartilhamento PDF/JSON, restauração, dark mode e seis idiomas. Atualizar capturas se houver diferença.
5. Gerar um **Android App Bundle de release assinado** com a chave de upload sob controle do publicador. O debug APK não deve ser usado como release. Nenhuma chave ou senha foi criada/incluída neste pacote.
6. Completar os formulários de acesso, conteúdo, público, anúncios, classificação e testes exigidos pela sua conta no Play Console. Escolher país/preço/distribuição é decisão do titular; o pacote não ativa cobranças nem assinatura.

O projeto já declara targetSdk 36, compatível com o requisito atual para novos apps comuns. A elegibilidade final depende do Console, assinatura, testes e declarações do publicador; dimensões corretas de imagem não equivalem à aprovação da loja.

## Regenerar localmente

Na raiz do repositório, com dependências e Chromium instalados:

```sh
node tools/publishing-assets.mjs
node tools/validate-publishing.mjs
python3 tools/package-publishing.py
```

A geração usa um servidor temporário na porta 8776 e perfis isolados. Não utiliza os dados do usuário da porta 8080. O script não chama a API Google nem publica arquivos na loja. As fontes/prompts já estão no pacote; regenerar os layouts e capturas não chama novamente a ferramenta de geração de imagens.

## Referências oficiais

- [Imagens e capturas da ficha](https://support.google.com/googleplay/android-developer/answer/9866151?hl=en)
- [Tamanhos dos campos e criação do app](https://support.google.com/googleplay/android-developer/answer/9859152?hl=en)
- [Ícone da Google Play](https://developer.android.com/distribute/google-play/resources/icon-design-specifications)
- [Data safety](https://support.google.com/googleplay/android-developer/answer/10787469?hl=en)
- [Política de dados e privacidade](https://support.google.com/googleplay/android-developer/answer/10144311?hl=en)
- [Target API](https://support.google.com/googleplay/android-developer/answer/11926878?hl=en)
- [Assinatura do aplicativo](https://developer.android.com/studio/publish/app-signing)
- [Estrutura de metadados fastlane Supply](https://docs.fastlane.tools/actions/supply/)
