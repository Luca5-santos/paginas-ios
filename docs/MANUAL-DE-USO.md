# EntrePáginas | manual iOS de homologação

Esta variante é uma trilha de testes. O [guia técnico](../CONTINUIDADE.md) explica quais arquivos existem e por que a versão iOS pode diferir da web e do Android. O repositório não confirma disponibilidade na App Store, TestFlight ou instalação de um IPA sem assinatura.

## Em um build autorizado
1. Abra o app e adicione um livro fictício. Confira se ele aparece na estante e se o progresso é preservado após fechar e reabrir.
2. Procure as preferências de lembrete e confira a permissão nas configurações do iOS, caso o build a solicite. Teste permitido e negado separadamente. Não presuma paridade com o Android.
3. Se houver autenticação/sincronização na versão entregue, siga as instruções específicas do teste e não use a conta real para validar a troca de perfis. Não presuma que apagar o app exclui uma conta no servidor.
4. Ao relatar problema, informe modelo, versão do iOS, revisão/build e etapas, sem senhas ou dados de leitura.

Para uso da versão web, veja o manual do repositório paginas-app. Não baixe IPA de origem desconhecida nem use credenciais de publicação para instalar um teste.
