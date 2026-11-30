# Login Google — configuração para CatFamily

Domínio informado: **https://catfamily.audeladedonnees.fr**.

A integração web usa Google Identity Services e valida o ID token no backend com a biblioteca oficial google-auth-library. Sem GOOGLE_CLIENT_ID, a API informa que o provedor não está configurado e nenhum SDK Google é carregado. O aplicativo continua funcionando sem conta e com email/senha.

## Configurar no Google Cloud

1. Acesse [Google Cloud Console](https://console.cloud.google.com/auth/clients) com a conta responsável pelo aplicativo e selecione/crie o projeto correto.
2. Configure a marca, público e contatos no Google Auth Platform. Use os dados públicos reais do publicador e as URLs reais de termos/privacidade. Se o aplicativo estiver em teste, configure as contas de teste autorizadas pelo Google.
3. Crie um cliente OAuth do tipo **Web application**.
4. Em **Authorized JavaScript origins**, adicione exatamente `https://catfamily.audeladedonnees.fr`.
5. Copie o **Client ID**, que termina em `.apps.googleusercontent.com`, para o `.env` privado do servidor:

```dotenv
GOOGLE_CLIENT_ID=SEU_CLIENT_ID.apps.googleusercontent.com
SESSION_COOKIE_SECURE=true
```

O Client ID é um identificador público. Este fluxo não utiliza Client Secret. Nunca inclua segredos de cliente no bundle web, no APK, no Git ou em capturas.

6. Recrie o serviço API para carregar a variável e atualize a imagem web/Nginx com a política de conteúdo fornecida:

```sh
docker compose up -d --build
```

7. No site, abra Perfil → Continuar com Google → Carregar login do Google. A biblioteca oficial só é carregada após essa ação explícita. O botão oficial abre o fluxo do Google. O token retorna por callback JavaScript e é enviado ao endpoint de mesmo domínio; não há rota de redirecionamento OAuth para configurar neste fluxo popup.
8. Teste uma nova conta e uma conta já vinculada no domínio HTTPS. Certifique-se de que DNS, TLS e proxy preservam o Host público. Não use cookies inseguros em produção.

## Segurança e dados

- A API valida assinatura/certificados, audiência do cliente, emissor, expiração, email verificado e um nonce vinculado a um cookie HttpOnly/SameSite/Seguro com validade de cinco minutos.
- O desafio é descartado após uso. O identificador estável é o `sub` do Google; email sozinho não vincula contas.
- Se o email já existe em uma conta local, entre com a senha e use **Vincular conta Google**. Esse fluxo exige a senha atual e vincula o desafio à sessão e à conta corretas.
- O vínculo nunca mistura backups, registros ou administrações entre contas. O mesmo sub não pode pertencer a duas contas. O Google não tem acesso a Drive, Calendar ou registros de gatos por esta integração.
- Apenas identificador Google e email são usados para conta; ID tokens não são persistidos nem incluídos em exports. Não são armazenados access/refresh tokens Google.
- Novas contas Google recebem o código de recuperação do CatFamily. Guarde-o. Uma senha local pode ser definida pelo fluxo de recuperação com esse código. A sessão da aplicação continua sendo um cookie opaco; não é o token Google.
- Não foi realizado login com uma conta Google real: falta o Client ID do publicador. Testes locais usam identidades sintéticas, a biblioteca oficial para assinatura e PostgreSQL em WebAssembly. Eles não são prova de consentimento/configuração Google em produção.

## Android e publicação

O APK atual permanece local e não oferece contas nem login Google dentro da WebView. Google Identity Services web não deve ser apresentado como login nativo Android. Para adicionar Google ao APK, é necessário integrar uma credencial nativa ou navegador externo apropriado, configurar cliente Android com pacote e certificado de assinatura e conectar a API HTTPS com transporte/sessão apropriados; isso não está habilitado por este cliente web.

Por isso o pacote de publicação Android continua descrevendo a edição local. Antes de publicar uma futura edição Android com contas, atualize a política e a declaração Data safety, implemente exclusão de conta no app e na web e valide o fluxo no aparelho. O backend atual ainda não oferece exclusão de contas; não declare essa função como pronta.

## Referências oficiais

- [Botão Google Identity Services](https://developers.google.com/identity/gsi/web/guides/display-button)
- [Verificação do ID token no servidor](https://developers.google.com/identity/gsi/web/guides/verify-google-id-token)
- [Configuração do cliente e origens](https://developers.google.com/identity/oauth2/web/guides/get-google-api-clientid)
