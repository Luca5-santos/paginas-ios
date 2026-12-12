# EntrePáginas | continuidade iOS

**12/12/2026: desenvolvimento pausado.** Este repositório preserva a variante iOS. A fonte web/Android é [paginas-app](https://github.com/Luca5-santos/paginas-app), com seu guia na branch docs/continuidade-2026-12. Não suponha paridade entre as duas árvores.

## Escopo e estado
O app acompanha leitura, estante e lembretes. A variante iOS empacota um snapshot web no Capacitor. A base revisada, 74b9e5207162082c92beb88ad8905bc280060b26, traz um workflow de IPA em macOS. Um ZIP de IPA ou uma compilação sem assinatura não equivale a instalação em aparelho, TestFlight ou publicação. Não há aceite de dispositivo/distribuição confirmado por esta revisão. Não altere contas Apple nem pipeline de assinatura por conta própria.

## Mapa do código
| Arquivo | Função |
| --- | --- |
| www/index.html | Interface e lógica do snapshot: estante, leitura, persistência e lembretes; compare divergências com a web antes de portar correções. |
| www/sw.js, www/manifest.json, www/icon.png | Cache para uso web, instalação e ícone. |
| assets/icon-only.png | Base de arte para gerar recursos nativos. |
| capacitor.config.json, package.json | Identidade do pacote, diretório web e dependências Capacitor/iOS. |
| .github/workflows/build-ipa.yml, build-ipa.yml | Workflow ativo de compilação iOS e cópia de referência. Verifique diferenças e o que o pipeline produz antes de usar artefatos. |
| LEIA-ME-IOS.md | Roteiro de build anterior; cruza com o workflow vigente, não prova disponibilidade de assinatura. |

## Retomada
Abra branch em ambiente macOS autorizado na nuvem. Compare apenas arquivos-fonte selecionados, sem copiar artefatos, certificados, dados ou configurações de conta. Faça inventário de paridade de sincronização, notificações, conta e privacidade antes de trabalhar em assinatura. Valide no simulador e em aparelho quando autorizados; teste permissões e mantenha o estado de leitura separado por conta, se sincronização for portada. O trabalho em web e Android não confirma a variante iOS.

Antes de cada mudança, registre motivo, revisão base, teste, diferenças conhecidas e próxima etapa. Não faça merge, publicação ou execução de pipeline para uma alteração só de documentação.

## Manual da aplicação

[Como usar a aplicação e quais são os limites atuais](docs/MANUAL-DE-USO.md).
