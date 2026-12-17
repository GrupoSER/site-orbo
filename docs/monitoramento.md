# Monitoramento do site da Órbo

Os pontos já estão no código. Para ligar, basta preencher os códigos em `src/lib/config.ts`.

## Como ligar

1. Crie um contêiner Web no Google Tag Manager, só para o site da Órbo.
2. Coloque o código em `src/lib/config.ts` e publique o site de novo.
3. No Tag Manager, crie a tag do Google Analytics 4 e, se houver anúncios, a da Meta e a do Google Ads.
4. Nas tags de anúncios, exija o consentimento `ad_storage`. Na do Analytics, `analytics_storage`.
5. Crie um acionador de evento personalizado para cada nome da tabela abaixo. No Analytics, marque `lead` como evento principal (conversão).

Enquanto os dois códigos estiverem vazios, nada sai do navegador da pessoa.

## Pixel da Meta

Há dois caminhos, e só um deve ser usado, para não contar em dobro:

- **Pelo Tag Manager:** crie a tag lá e deixe o campo do pixel vazio.
- **Direto no site:** preencha `pixel` em `src/lib/config.ts`. O site envia `PageView`, `ViewContent` (troca de produto), `Lead` (contato), `DemoCompleta` e `TesteAiFirst`. Ele só liga com o aceite de "Anúncios", e a coleta automática de textos da página fica desligada.

## Regras que o código já garante

- Tudo começa negado. O Tag Manager só é baixado depois do aceite.
- Quem recusa não gera evento. Quem muda de ideia tem os cookies apagados e a página recarregada.
- Nenhum evento leva texto digitado, nome, e-mail, telefone ou documento.
- O texto da conversa do WhatsApp não fica no link, para não ser gravado pela medição automática de cliques.

## Eventos

| Evento | Quando acontece | Dados |
|---|---|---|
| `lead` | Clique em WhatsApp, telefone ou e-mail. **É a conversão** | `canal`, `lugar`, `produto`, `atendidos`, `area`, `pecas` |
| `consentimento` | Escolha no aviso de cookies, agora ou numa visita anterior | `medicao`, `marketing` |
| `ver_secao` | Uma seção chega ao meio da tela, uma vez por visita | `secao` |
| `rolagem` | Passa de 25, 50, 75 e 90% da página | `porcentagem` |
| `clique_botao` | Botão que leva a outra parte do site | `alvo`, `lugar` |
| `clique_saida` | Link para outro site, como o de um produto | `destino`, `lugar` |
| `escolher_produto` | Troca de produto | `produto`, `origem` (orbita, aba, abertura, menu, demonstracao) |
| `demo_inicio` | Primeiro clique dentro de uma demonstração | `produto` |
| `demo_tarefa` | Cumpre uma das três tarefas sugeridas | `produto`, `tarefa` |
| `demo_completa` | Cumpre as três tarefas | `produto` |
| `demo_recomecar`, `demo_ampliar` | Botões da demonstração | `produto` |
| `demo_tela` | Abre uma tela do Órbo AI | `tela` |
| `orbita_pergunta` | Pergunta algo à Órbita | `assunto`, `digitada` (sim ou não; o texto não vai) |
| `tarefa_criada` | Aprova uma tarefa no Órbo AI | `tela`, `quantidade` |
| `audio` | Clica em ouvir | `pessoa` |
| `som` | Liga ou desliga o som | `ligado` |
| `corrida_ai_first` | Roda a comparação AI First | |
| `certificacao_teste` | Marca o primeiro critério do teste | |
| `sob_medida_inicio` | Mexe pela primeira vez no "Monte o seu" | |
| `sob_medida_area` | Escolhe uma área do Direito | `area` |
| `filtro_publicacoes` | Usa os filtros de publicações | |
| `erro_site` | Uma falha no código do próprio site | `arquivo`, `linha` |

## Perguntas que isso responde

- Qual produto chama mais atenção e qual é de fato usado? Compare `escolher_produto` com `demo_inicio` e `demo_completa`.
- O que leva a pessoa a falar com a gente? Veja `lead` por `lugar` e `produto`.
- A certificação interessa? Compare `ver_secao` de `certificacao`, `certificacao_teste` e `lead` com `lugar` igual a `certificacao`.
- Onde as pessoas desistem? Veja a sequência de `ver_secao` e `rolagem`.
