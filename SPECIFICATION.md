# CATFAMILY — AUDELA APPS
## Especificação funcional e técnica — Versão 1.0

Documento de requisitos consolidado a partir da especificação editada na conversa. Mantém as 43 seções e os objetivos do produto; não é uma transcrição literal. O item isolado “C” na fase 3 foi mantido como questão em aberto, sem atribuir significado não confirmado. A versão executável inicial 0.1.0 implementa apenas um subconjunto: consultar ROADMAP.md e docs/STATUS.md.

## 1. Objetivo do projeto
Desenvolver um aplicativo completo de gerenciamento de saúde, alimentação, higiene, comportamento, despesas e cuidados de gatos domésticos, comercializável na Google Play e futuramente na Apple App Store. Diferenciais: offline sem cadastro obrigatório, interface moderna intuitiva e responsiva, especialização felina, múltiplos animais, compartilhamento familiar opcional, estatísticas avançadas, privacidade e propriedade dos dados, ausência de publicidade invasiva e exportação dos dados pessoais sem assinatura. Nome CatFamily, marca AUDELA Apps.

## 2. Arquitetura técnica
Frontend: HTML5, CSS moderno, TypeScript, Vue.js 3, Vite, Pinia, Chart.js, Lucide Icons, Capacitor Android/iOS. Persistência SQLite nativa, IndexedDB web, repositories, migrations versionadas, persistência automática, suporte offline. Backend opcional Python Flask, SQLAlchemy, PostgreSQL, REST API OpenAPI, JWT com refresh tokens, S3-compatible para fotos/documentos, Docker/Compose e Nginx. As funções locais não dependem do backend. Integrações: notificações locais, câmera, galeria, filesystem, compartilhamento, preferências, conectividade, compras, biometria opcional. Validar compatibilidade de bibliotecas/plugins antes de instalar.

## 3. Design e identidade visual
Original, acolhedora e profissional. Cores: #438A76 verde principal, #24594B verde escuro, #FAF7F2 creme, #E8A6A6 rosa, #E9BC70 amarelo, #273532 texto, #121C19 fundo escuro. Cards arredondados, sombras discretas, ícones consistentes, ilustrações originais, animações leves, dark mode, temas personalizáveis, skeleton loading e feedback. Smartphones/tablets, retrato/paisagem, safe areas, sem sobreposição. Mascote Miko no onboarding, educação e conquistas. Ícone adaptativo Android, splash, logo, ilustrações de onboarding e materiais de loja.

## 4. Navegação principal
Barra inferior Início, Cuidados, Adicionar registro (central e rápido), Estatísticas, Perfil. Seletor de gato no cabeçalho sem sair da tela atual.

## 5. Onboarding
Quatro etapas: apresentação, primeiro gato, configuração dos cuidados, notificações. Ignorar opcionais, usar sem conta, criar conta depois, importar backup, escolher idioma e unidade. Cadastro inicial simples sem informações médicas completas.

## 6. Cadastro dos animais
Múltiplos gatos. Nome, foto, nascimento, idade estimada, raça, sexo, cor, peso atual e de referência (proprietário/veterinário), microchip, passaporte, esterilização e data, adoção, indoor/outdoor/misto, alergias, doenças crônicas, grupo sanguíneo quando conhecido, veterinário, observações. Arquivar falecidos preservando histórico; memorial privado opcional.

## 7. Dashboard principal
Foto/nome, idade/peso, próximos compromissos, cuidados pendentes, medicamentos do dia, última alimentação/limpeza da caixa/pesagem, despesas do mês, alertas do usuário, progresso de tarefas, registro rápido. Widgets personalizáveis e reordenáveis. Sem indicador interpretável como diagnóstico.

## 8. Gestão de saúde
Prontuário cronológico: consultas, vacinas, vermífugos, antiparasitários, doenças, alergias, cirurgias, hospitalizações, laboratórios, imagem, tratamentos, sintomas, observações veterinárias. Cada registro: data/hora, categoria, descrição, veterinário, clínica, custo, fotos, anexos, acompanhamento e lembrete. Pesquisa, edição, exclusão, filtros.

## 9. Carteira de vacinação
Nome/tipo/fabricante/lote, data, veterinário, reforço, foto de comprovante. Lembretes configuráveis (ex. 30, 7, 1 dia). Não gerar protocolo sem orientação veterinária.

## 10. Medicamentos
Nome, apresentação, dose prescrita, unidade, via, frequência, início/fim, horários, instruções, veterinário, estoque, quantidade usada. Notificações locais; administrado, esquecido, atraso, parcial, observações, histórico, pessoa responsável, estoque baixo, prevenção de duplicidade. Adiar lembretes 5/15/30/60 min. Nunca recomendar dose nem repetir automaticamente dose esquecida.

## 11. Alimentação
Ração seca/úmida, natural, petiscos, suplementos, outros. Marca, produto, quantidade oferecida/consumida, unidade, horário, calorias do fabricante, aceitação, notas, custo. Plano configurável, histórico diário, comparação oferecido/consumido, estoque, compras, custo mensal, gráficos e alterações de dieta. Não prescrever dietas/quantidades.

## 12. Hidratação
Água oferecida/consumida quando mensurável, trocas, limpeza de fontes, recipiente. Histórico/gráficos. Distinguir medição de estimativa; ausência de registro não é ausência de consumo.

## 13. Caixa de areia
Limpeza, troca completa, tipo de areia, quantidade/frequência de urina, frequência/consistência das fezes, ocorrências fora da caixa, sangue observado, notas, fotos opcionais. Múltiplas caixas, animal desconhecido quando necessário, gráficos de frequência e tendências. Orientação educativa de urgência (ex. dificuldade para urinar), sem diagnóstico.

## 14. Peso e medidas
Peso, data, unidade, método, observações, condição corporal avaliada pelo proprietário/veterinário. Evolução, média móvel, variação percentual, referência, 7/30/90/365 dias. kg/lb. Não classificar saúde/obesidade/desnutrição apenas pelo peso.

## 15. Comportamento e atividades
Apetite, energia, sono, brincadeiras, socialização, vocalização, agressividade, ansiedade observada, isolamento, arranhadores, exploração, mudanças ambientais. Escalas simples ilustradas. Calendário de brincadeiras, enriquecimento, brinquedos, duração, frequência. Comparar tendências sem inferir causalidade/diagnóstico.

## 16. Higiene e manutenção
Escovação, unhas, dentes, orelhas, olhos, banho quando apropriado, camas, brinquedos, comedouros, bebedouros. Frequências personalizadas, lembretes recorrentes.

## 17. Agenda e notificações
Visualizações diária/semanal/mensal/lista. Recorrência diária/semanal/mensal/anual/intervalo/dias específicos. Alimentação, medicamentos, vacinas, consultas, higiene, compras, aniversários e tarefas. Tratar fuso/DST, edição de recorrência, permissões Android, reboot, duplicidade e cancelamento. Informar quando restrições impedirem lembretes confiáveis.

## 18. Gestão financeira
Despesas por gato ou residência: alimentação, veterinário, medicamentos, vacinas, higiene, areia, brinquedos, seguro, transporte, hotel/cuidador, outros. Recorrência, comprovantes, orçamento mensal/real, categorias, comparação animais, média mensal, evolução anual, CSV. EUR/USD/BRL/GBP/CHF/CAD e outras; unidades inteiras mínimas ou decimal apropriado. Não somar moedas distintas sem conversão explícita.

## 19. Veterinários e clínicas
Nome, clínica, telefone, email, endereço, horários, emergência, especialidades, notas. Ligar, email, mapas. Área rápida de contatos de emergência.

## 20. Documentos e relatórios
Armazenar receitas, exames, carteiras de vacinação, passaporte, certificados, adoção, seguro, faturas, fotos (PDF/JPG/PNG/WebP). PDF com identificação, histórico, vacinas, remédios, peso, alimentação, sintomas, notas, contato veterinário; selecionar período/categorias. Identificar como registros fornecidos pelo proprietário, não documentos oficiais.

## 21. Álbum de fotografias
Linha do tempo com fotos, legendas, álbuns, datas, comparação, favoritos, compressão, miniaturas, exportação e compartilhamento. Remover metadados de localização por padrão ao compartilhar.

## 22. Compartilhamento familiar
Backend opcional. Grupos: proprietário, administrador, cuidador, leitor. Convites, animais específicos, tarefas, autor de cuidado, sincronização de administração, histórico de atividades, revogação, aceitar/rejeitar convites. Isolamento entre famílias e validação de autorização no servidor.

## 23. Modo cuidador
Acesso temporário em ausências: alimentação, medicamentos prescritos, higiene, tarefas, informações relevantes, veterinários/emergência. Validade configurável; registrar conclusão sem expor finanças/documentos privados.

## 24. Identificação por QR Code
Perfil público opt-in: nome, foto, dados essenciais escolhidos, contato autorizado, mensagem de perda. Identificadores aleatórios revogáveis. Não expor endereço, prontuário, microchip completo, telefone sem autorização. Imprimível em medalha; não substitui microchip oficial.

## 25. Modo gato perdido
Perfil temporário com última localização, data, fotos, características, contato autorizado, cartaz PDF, compartilhar em redes, encerrar alerta. Não publicar dados pessoais/localização automaticamente.

## 26. Estatísticas e analytics
Gráficos interativos de peso, consumo, hidratação, caixa, adesão, tarefas, despesas mensais/categoria, atividades, sintomas. Filtros animal/período/categoria/tipo; 7/30/90/365 dias ou personalizado. Distinguir ausência de dados de zero.

## 27. Assistente educativo com IA
Futuro opcional. Comportamento, enriquecimento, higiene, cuidados gerais, preparação da consulta. RAG com fontes veterinárias confiáveis e licenças respeitadas; citar fontes e limites. Sem diagnóstico, prescrição, alteração de dose, tratamento individualizado ou substituição do veterinário. Consentimento explícito antes de enviar dados/documentos externos.

## 28. Gamificação
Opcional: primeira semana, peso atualizado, carteira organizada, atividades, finanças, aniversário de adoção, álbum completo. Medalhas e mascote. Não incentivar procedimentos, medicamentos ou alimentação desnecessários por recompensas.

## 29. Internacionalização
Francês, inglês, português brasileiro, espanhol, italiano, alemão. Arquivos de tradução, formatos regionais data/moeda, métrico/imperial, pluralização/fallback, sem textos fixos nos componentes.

## 30. Modelo de monetização
Grátis: dois animais ativos, histórico, medicamentos, vacinas, alimentação, caixa, lembretes, gráficos básicos, exportação dos próprios dados, backup/restauração local, sem publicidade invasiva. Premium Offline 9,99 € uma vez: ilimitados, estatísticas avançadas, PDFs personalizados, temas, widgets, dashboard, organização. Cloud 2,99 €/mês ou 24,99 €/ano: sincronização, backup automático, família, cuidador online, QR público, colaboração. Entitlements independentes, validar compras via lojas, restaurar compras, acesso local/exportação preservados após cancelamento, preços configuráveis. Preços sugeridos, não fixos.

## 31. Modelo de dados
UUIDs. Entidades: users, households, household_members, pets, veterinarians, clinics, health_records, vaccinations, medications, medication_schedules, medication_administrations, food_products, feeding_records, water_records, litter_boxes, litter_records, weight_records, behavior_records, activity_records, grooming_records, care_tasks, appointments, reminders, expenses, budgets, documents, photos, achievements, user_achievements, caregiver_access, public_pet_profiles, lost_pet_alerts, subscriptions, entitlements, sync_queue, audit_logs, app_settings. Campos comuns: id, household_id, pet_id, created_at, updated_at, deleted_at, created_by, version, sync_status. FKs, índices, constraints, consultas animal/categoria/data; administração idempotente e sem duplicidade.

## 32. Estratégia offline-first
Salvar local antes da sync. Fila persistente, idempotência, retry/backoff, versões, conflitos, tombstones, sync incremental, indicadores e resolução explícita. Preservar eventos de medicamentos/tarefas sem sobrescrever silenciosamente administrações concorrentes. Modo avião.

## 33. API REST
/api/v1: /auth, /users, /households, /households/{id}/members, /pets, /pets/{id}/health, /pets/{id}/vaccinations, /pets/{id}/medications, /pets/{id}/feeding, /pets/{id}/water, /pets/{id}/litter, /pets/{id}/weight, /pets/{id}/behavior, /pets/{id}/expenses, /pets/{id}/documents, /pets/{id}/photos, /pets/{id}/statistics, /reminders, /sync, /subscriptions, /exports, /public/pets. Paginação, validação, rate limiting, códigos HTTP, OpenAPI; sem logs sensíveis.

## 34. Segurança e privacidade
RGPD/GDPR. HTTPS, tokens seguros, hash de senhas, autorização por residência/animal, URLs temporárias, validação/limite de uploads, SQL injection/XSS, exportação, exclusão de conta, revogação, retenção, consentimento, auditoria, backups protegidos. Nada público por padrão; sem treinamento de IA sem autorização explícita.

## 35. Backup e recuperação
Arquivo compactado com manifesto versionado, dados, configurações, anexos/fotos, checksums. Criptografia por senha opcional. Exportar, importar, validar, prévia, merge ou substituir, proteção contra arquivos maliciosos, recuperação de falha. Nunca apagar antes de validar.

## 36. Performance
Inicialização rápida, smartphones de entrada, responsividade, bateria, sem chamadas desnecessárias. Lazy loading, paginação, virtualização, compressão, miniaturas, relatórios assíncronos, SQLite indexado, debounce, limitar animações e respeitar redução de movimento. Evitar imagens grandes, dependências supérfluas e polling.

## 37. Acessibilidade
Buscar WCAG 2.2 AA: contraste, leitores de tela, labels, teclado, texto ajustável, alvos de toque, feedback visual/textual, não apenas cor, movimento reduzido.

## 38. Estrutura do repositório
Monorepo: apps/mobile, apps/web; packages/ui, domain, database, i18n, analytics, notifications, sync, billing; backend/app, models, services, api, migrations, tests; assets/branding, icons, illustrations; tests/unit, integration, e2e; docs, deployment; README.md, CHANGELOG.md, .env.example, docker-compose.yml. Separar UI, negócio, persistência, integrações e serviços; evitar HTML monolítico.

## 39. Testes automatizados
Vitest, Playwright, Pytest, ferramentas Android. Testar cadastro/edição, persistência, modo avião, recorrência de medicamentos, duplicidade, fuso, backup/restore, CSV/PDF, isolamento, revogação cuidador, reconexão, conflitos, cancelamento e restauração de compras, exclusão, acessibilidade, telas, migrations. Não declarar testes não executados.

## 40. Roadmap de implementação
Fase 1 MVP offline: identidade, onboarding, gatos, dashboard, prontuário, vacinação, medicamentos, alimentação, hidratação, caixa, peso, higiene, agenda, notificações, SQLite, gráficos básicos, backup, internacionalização; sem backend. Fase 2 comercial: despesas, PDF, documentos, álbum, estatísticas avançadas, gamificação, Premium Offline, compras, Android. Fase 3 Cloud: Flask, PostgreSQL, item “C” (a esclarecer), sincronização, backup remoto, família, cuidador, QR, gato perdido, assinaturas. Fase 4 expansão: IA educativa, widgets nativos, dispositivos inteligentes opcionais, iOS e outras espécies.

## 41. Critérios de aceitação do MVP
Instalar/iniciar Android, cadastro sem conta, funções principais em modo avião, persistência após encerrar, lembretes nativos nos cenários testados, alimentação/peso/cuidados e histórico, exportar/restaurar, sem botões importantes vazios, sem sobreposição, seis idiomas, testes essenciais aprovados.

## 42. Entregáveis
Código, README, arquitetura, esquema/migrations, testes, API quando implementada, Docker backend, i18n, ícones/recursos, build web, APK de teste se SDK disponível, AAB mediante assinatura, instruções Play Console, política/termos preliminares, CHANGELOG, pendências explícitas. Sem credenciais reais ou chaves privadas.

## 43. Instruções de execução para o agente de desenvolvimento
Analisar repositório; inicializar se vazio; manter SPECIFICATION.md e ROADMAP.md; implementar Fase 1 primeiro, com funcionalidades reais e demo separada; preservar recursos; lint/typecheck/test/build após etapas e corrigir erros; documentar decisões e limitações; atualizar CHANGELOG; não fingir integrações; MVP sem serviços pagos; priorizar estabilidade, privacidade, mobile e visual; desativar futuras features incompletas; entregar versão executável. Começar pela arquitetura, identidade visual e Fase 1.
