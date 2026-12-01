# Proteção de dados — plano operacional do CatFamily

Revisado em 01/12/2026. Este documento registra o estado técnico e o trabalho do responsável; não comprova conformidade. A política pública é gerada de privacy-content.json por tools/build-privacy.py. As seis páginas HTML não exigem JavaScript ou autenticação.

## Identificação fornecida

- Nome informado: audeladedonnees.fr; Grenoble, França.
- Contato de privacidade: admin@audeladedonnees.fr. Não foi enviado email pelo desenvolvimento.
- Hospedagem informada: Europa. Não presume União Europeia/EEE, país, datacenter ou operador específico.
- Confirmar razão social registrada, endereço profissional completo, eventual representante/encarregado aplicável e responsável operacional pelo atendimento. Não inventar registro, encarregado, provedor ou certificação.

## Inventário inicial

| Operação | Dados/pessoas | Finalidade | Local e destinatários | Retenção/base a confirmar |
| --- | --- | --- | --- | --- |
| Diário local | Perfis, observações, contatos de terceiros, fotos, PDFs, instruções e despesas inseridos pelo responsável pelo gato | Funcionalidades offline solicitadas | IndexedDB no navegador/aparelho, sem acesso automático do publicador | Até exclusão/limpeza pelo usuário; avaliar papéis conforme modo de uso |
| Conta web opcional | Email, identificador, senha com hash, hashes de recuperação/sessão | Serviço solicitado e segurança | API/PostgreSQL e hospedagem a identificar | Proposta de execução do serviço para conta; interesse legítimo avaliado para segurança; ciclo da conta pendente |
| Backup explícito | Snapshots completos do diário e anexos, versões, identificadores de requisição | Guardar/restaurar cópias a pedido | API/PostgreSQL, sem acesso pelos membros de família | Não há expurgo automático; aprovar períodos, base aplicável e exclusão |
| Quadros familiares | Tarefas/instruções/confirmações projetadas, autor por email, membros/papéis e convites | Colaboração solicitada | Membros autorizados e infraestrutura do serviço | Revogação não apaga eventos; avaliar histórico e direitos dos demais membros |
| Google web, se ativado | Identificador e email verificado; token recebido para validação; desafio com hashes | Autenticação escolhida | Google e API, sem Drive/Calendar | Desativado sem Client ID; avaliar termos, bases e transferências antes de ativar |
| Infraestrutura | IP recebido, horário, URL, dados técnicos; contadores de limitação em memória | Disponibilização e proteção | Nginx/operador, possíveis proxies/CDN a identificar | Access log ativo; rotação/retenção não comprovadas; avaliar minimização e interesse legítimo |
| Direitos | Email, solicitação e evidência mínima de identidade | Atender obrigações e direitos | Caixa de privacidade e pessoal autorizado | Definir controle de acesso e prazo documentado; não pedir senha ou recuperação |
| Dicas do Miko | Leitura local de contagens/datas do gato selecionado | Organização do diário | Próprio aparelho, sem novo upload/modelo | Sem armazenamento de resultados ou decisão jurídica sobre pessoas |

As bases são propostas por finalidade a validar pelo controlador, não “consentimento para tudo”. Opção de backup/compartilhamento é controle do produto e não resolve a base legal de todos os dados de terceiros. Dados veterinários não são dados de saúde humana por definição; documentos/notas podem conter informações pessoais sensíveis que não deveriam ser solicitadas.

## Atendimento a direitos

1. Receber pedidos em admin@audeladedonnees.fr e registrar data, direito, sistema, responsável e prazo legal aplicável. Confirmar recebimento.
2. Identificar os dados sob controle efetivo do publicador. Ele não lê/apaga automaticamente a IndexedDB de um aparelho remoto. Separar local, backups, conta, quadros, logs e exportações.
3. Verificar identidade com informação proporcional ao risco e dados já disponíveis. Nunca solicitar senha, recuperação, prontuário completo ou documento de identidade por padrão.
4. Analisar acesso, correção, cópia/portabilidade, exclusão, restrição, oposição, compartilhamento e retirada de consentimento, conforme lei/base aplicável. Exportação local não cobre necessariamente todos os dados do servidor.
5. Atribuir operador técnico autorizado para dados remotos e testar antes de ações destrutivas. O app não tem fluxo de exclusão de conta; logout/desativação não são exclusão.
6. Delimitar cópias, dependências de família e eventuais obrigações de conservação. Preservar dados de outras pessoas somente com justificativa aplicável, documentada e informada; avaliar anonimização.
7. Definir remoção/expiração nas cópias de infraestrutura e propagação a operadores; evitar ressuscitar dados excluídos ao restaurar backup. Registrar conclusão ou fundamento de limitação.
8. Responder nos prazos da lei efetivamente aplicável. Não adotar prazo universal LGPD/RGPD nem prometer SLA não operacionalizado.

## Pendências antes da produção

- Aprovar tabela por finalidade para contas, snapshots e versões, quadros, logs, solicitações e backups de infraestrutura. “Até quando necessário” sem avaliação/execução não resolve retenção.
- Inventariar provedor e suboperadores, contrato de tratamento, países, acessos administrativos e salvaguardas de transferência. Europa não identifica o EEE.
- Sessões expiram após 7 dias; desafios Google após 5 minutos; convites após 48 horas. Expiração de uso não significa eliminação física imediata: a limpeza atual ocorre em operações posteriores.
- Implementar ciclo de exclusão de conta/dados e expurgo das versões com testes de isolamento/referências e política aprovada. Não houve exclusão de dados por este trabalho.
- Rever access logs e retenção no host/proxy; não registrar corpos, tokens, senhas ou registros pessoais.
- Reavaliar política a cada SDK, finalidade, permissão, hospedagem ou recurso nativo novo.

## Incidentes

Definir responsáveis por triagem. Conter acessos, preservar evidência mínima com acesso restrito, identificar dados/pessoas, avaliar risco, documentar medidas e determinar notificações às autoridades e pessoas conforme legislação aplicável. Aplicar os prazos vigentes do regime relevante; indisponibilidade, vazamento e perda local são eventos distintos. Não publicar registros, segredos ou dados de vítimas em tickets públicos. Essa rotina administrativa precisa ser assumida pelo publicador.

## Entrega

- Fonte: docs/legal/privacy-content.json; identidade/pendências: publisher.json.
- URL pretendida: https://catfamily.audeladedonnees.fr/apps/web/privacy.html e cinco variantes. Arquivos disponíveis no projeto; não houve deploy dessa URL.
- Acesso por Perfil e pelos diálogos. Sem checkbox de consentimento genérico e sem bloquear o diário.
- Minuta até aprovação das pendências. Remover aviso/noindex somente após revisão real e sincronizar as seis versões.
- Antes da Play: confrontar com binário assinado e SDKs, preencher Data safety e fornecer URL HTTPS pública. Futura edição Android com contas exige o fluxo de exclusão aplicável; a edição atual é local.
- Não houve auditoria independente, DPA assinado, certificação RGPD/LGPD, validação da caixa de email, configuração do host ou mudança no banco.

## Fontes primárias consultadas em 01/12/2026

- [CNIL — transparência](https://www.cnil.fr/fr/conformite-rgpd-information-des-personnes-et-transparence)
- [CNIL — conceitos](https://www.cnil.fr/fr/rgpd-de-quoi-parle-t-on)
- [RGPD oficial](https://eur-lex.europa.eu/eli/reg/2016/679)
- [LGPD compilada](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm)
- [ANPD — direitos](https://www.gov.br/anpd/pt-br/assuntos/titular-de-dados/direito-dos-titulares)
- [ANPD — petição](https://www.gov.br/anpd/pt-br/canais_atendimento/cidadao-titular-de-dados/denuncia-peticao-de-titular-referente-lgpd)
- [Google Play — User Data](https://support.google.com/googleplay/android-developer/answer/10144311)
- [Google Play — exclusão](https://support.google.com/googleplay/android-developer/answer/13327111)
