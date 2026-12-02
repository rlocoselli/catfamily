# Handoff para o titular da Google Play

## Pronto para revisão

- [x] Nome do pacote preservado: `com.audela.catfamily`.
- [x] Textos em seis idiomas com limites de caracteres verificados.
- [x] Ícone e banner nas dimensões exigidas; sete capturas reais de UI por idioma.
- [x] Arte, prompts, fixtures e procedência sem registros pessoais.
- [x] Ficha limita as promessas aos recursos do Android local.
- [x] Target SDK 36 configurado; variante release remove permissões de notificações/alarme/boot/wake inativas.
- [x] Guia de configuração Google para o domínio informado, sem credenciais inventadas.

## O que o titular precisa concluir

| Item | Estado / ação |
|---|---|
| Nome legal e contato público | Nome informado audeladedonnees.fr, Grenoble/França; admin@audeladedonnees.fr. Razão social registrada/endereço completo ainda pendentes. |
| Política pública | Rascunhos fornecidos; hospedar em URL HTTPS pública e disponibilizar no aplicativo. Não enviar o rascunho como política final. |
| Dados e SDKs | Revisar o binário assinado, uso de arquivos e terceiros, depois preencher Data safety. |
| Assinatura | AAB/APK 0.8.1 assinados, certificado verificado e chave privada local fora do Git. O titular deve guardar backup seguro da chave/senha. Publicação/Play App Signing ainda devem ser verificados no Console. |
| Aparelho físico / rede | Ainda não validado. Comparar capturas, exportação, retomada, persistência e uso offline. |
| Acesso para revisão | A edição Android local não exige conta. Explicar o fluxo de criar gato e adicionar registros; não oferecer credenciais de produção. |
| Anúncios e compras | A implementação atual não tem anúncios nem compras. Confirmar que o binário submetido corresponde a isso. |
| Classificação e público | Completar o questionário real. O mascote não deve ser usado para presumir público infantil ou classificação automática. |
| Testes da conta Play | Para contas pessoais às quais se aplica a regra atual, verificar teste fechado com pelo menos 12 participantes por 14 dias contínuos e solicitação de acesso à produção. O Console determina o fluxo aplicável. |
| Privacidade com contas futuras | Antes de publicar Android com contas, implementar exclusão no aplicativo e via web e revisar todos os materiais. O servidor atual ainda não tem essa função. |
| Client ID Google | Não disponível. Criar cliente Web com origem `https://catfamily.audeladedonnees.fr`; o fluxo web permanece desativado sem GOOGLE_CLIENT_ID. Não usar GIS dentro da WebView como login Android. |

## Passos de envio manual

1. Abra a conta correta no Play Console e crie/abra CatFamily; confirme o pacote antes do primeiro envio, pois nomes de pacote são permanentes.
2. Selecione o idioma padrão e complete o contato do titular.
3. Copie `title.txt`, `short_description.txt`, `full_description.txt` e as imagens da pasta do idioma. Inclua a localização de cada idioma desejado.
4. Complete a política e os formulários de conteúdo/dados/acesso da versão exata.
5. Envie o AAB **assinado** à faixa de teste apropriada e informe as notas `changelogs/4.txt`.
6. Faça testes e analise o relatório de pré-lançamento. Só então solicite a publicação conforme o fluxo da conta.

Nada neste pacote executa upload, define preços, aceita termos, cria credenciais ou publica o aplicativo automaticamente.

Fontes: [requisitos de testes](https://support.google.com/googleplay/android-developer/answer/14151465?hl=en), [preparação do app](https://support.google.com/googleplay/android-developer/answer/9859152?hl=en), [privacidade e exclusão](https://support.google.com/googleplay/android-developer/answer/10144311?hl=en).
