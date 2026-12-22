# Estante Viva no iPhone

A variante iOS continua um snapshot web embutido em Capacitor 7, com a mesma identidade de pacote, `com.entrepaginas.app`. O design parte do visual Estante Viva do [PR web/Android](https://github.com/Luca5-santos/paginas-app/pull/1). Desktop usa navegação no topo; na largura de telefone ficam seis abas embaixo, respeitando entalhe e indicador de início. A cena é desenhada em CSS/SVG e usa livros reais do snapshot local, sem capas ou livros de demonstração.

- **Cantinho:** usa a mesma estante modular, parede, madeira e decorações já configuradas. Personalizar abre o editor existente. Nenhum dado novo ou cópia da estante.
- **Ofensivas:** calendário civil local, diário e meta já existentes; distingue leitura parcial, meta, folga e futuro. Só registra a animação de leitura após a persistência confirmar o registro rápido; sem animações quando o sistema pede movimento reduzido. Mudar a meta recalcula a leitura passada como no modelo anterior. Folgas do app seguem a regra existente.
- **Notificações:** continuam locais, sem APNs. A UI mostra iOS e o estado retornado pelo sistema. O aviso de ofensiva tem opção independente do lembrete diário, mas ambos respeitam a permissão do aparelho e o dia protegido. Cancelamento de rotina alcança só IDs reservados pelos lembretes/risco, não outras notificações nem o teste. Agenda no máximo 57 pedidos por vez (14 × 4 mais um de risco). Permissão concedida e pedido agendado não equivalem a entrega. Restrições de Foco, tela bloqueada, horas silenciosas e reabertura só podem ser confirmadas num iPhone.
- **Offline:** a PWA coloca CSS e os dois módulos novos no próprio cache versionado. O app nativo usa a pasta `www` dentro do pacote, sem depender de hospedar esses arquivos externamente para abrir.

## Preservação e etapa posterior de sincronização

Neste lote não há Supabase, login, migração automática nem mudança de chave: `entrepaginas_v5` e fallbacks, exportação e importação existentes continuam. A atualização por cima com mesmo bundle é a via a testar em simulador/aparelho; não desinstalar a versão em uso antes de exportar. Uma mesma origem web/Android não compartilha automaticamente o localStorage do WebView iOS.

Para a futura sincronização: (1) exportar backup local antes de conectar; (2) validar forma do JSON e mostrar prévia sem escrita, mantendo IDs/referências de livros, prateleiras e decoração, datas locais, diários, capas e lixeira; (3) pedir ao titular que escolha importar/combinar/manter remoto antes de enviar qualquer dado; (4) usar identidade autentificada, política por usuário e revisão otimista de `reader_state` tal como na web, sem sobrepor silenciosamente; (5) verificar conta A → sair → conta B, offline/conflito e restauração em fixtures; (6) substituir/disponibilizar versão somente após validação. Não copiar segredos de distribuição ou dados dos usuários para GitHub. O código iOS de hoje não implementa este plano.

## Verificação

`node --test tests/estante-viva.test.cjs`. Com app servido na pasta `www`, usar snapshot fictício contendo livros, uma estante e diário; conferir cantinho, navegação, calendário e progresso em 390px e desktop. Simule o plugin iOS com permissão negada, IDs misturados e rejeição de agendamento. A simulação não certifica notificação em aparelho.

O fluxo `Gerar IPA (iPhone)` é manual por branch ou automático em main/master, usa macos-15 e apenas compila no padrão. Não produz IPA no push nem no modo padrão manual. Verifique SHA/status e que os estágios de IPA/upload foram ignorados. Artefato não prova instalação, distribuição, TestFlight ou App Store. Não crie certificado, assinatura nem publicação neste lote.

### Safari e Capacitor

- Para testar no Safari sem distribuir nada, sirva `www` por HTTP em localhost num Mac de teste ou use uma prévia **privada** HTTPS em nuvem. Abra em Safari/WebKit, teste viewport estreito e dados fictícios. Para teste no Safari do iPhone, o endereço da prévia deve ser acessível ao aparelho; ela não instala nem testa o plugin Capacitor. Não instale essa cópia por cima da biblioteca real.
- No workflow, escolha o ramo deste PR e marque **Somente validar o build iOS (sem IPA e sem artefato)** (`validate_only=true`). Essa opção roda Xcode no runner macOS, mas não empacota/upload de IPA. A opção vem marcada por padrão. Só para publicar um artefato público de CI com autorização específica, é preciso desmarcar `validate_only` **e** marcar `upload_ipa`. Push em main/master nunca faz upload. Dependendo da interface, o GitHub pode mostrar apenas os inputs disponíveis no workflow da branch padrão; nessa situação não clique no modo padrão. Se o disparo manual não expuser a opção, aguarde um acionamento autorizado que a reconheça.
- Um app empacotado com `CODE_SIGNING_ALLOWED=NO` não é instalável num iPhone como build de distribuição: o aparelho exige assinatura/provisionamento. Para execução de teste no simulador não é necessário carregar certificado de distribuição, mas é necessário macOS/Xcode. Para aparelho real, o dono precisa autorizar a assinatura adequada no fluxo Apple separado. Nenhum desses passos é publicação.
