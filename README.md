# Site da Órbo

Site institucional com um playground: cinco produtos funcionando em modo demonstração, sem cadastro, sem servidor e com dados fictícios.

```powershell
npm install
npm run dev      # http://localhost:5190
npm run falas    # confere se toda fala do site tem áudio gravado
npm run build    # confere os tipos e gera a pasta dist, pronta para publicar
```

| Onde | O que é |
|---|---|
| `src/lib/medicao.ts` | Consentimento e eventos. Ver `docs/monitoramento.md` |
| `privacidade.html` | Página de privacidade e cookies (`src/pagina/Privacidade.tsx`) |
| `src/lib/produtos.ts` | Nomes, frases, links dos produtos e contatos da empresa |
| `src/demos` | Uma demonstração por arquivo, com os dados fictícios no começo |
| `src/pagina` | Topo, abertura, órbita dos produtos (`Sistema.tsx`), playground, AI First, sob medida e empresa |
| `public/img` | Fotos de fundo geradas por IA (`abertura`, `sala`), a do login do Localiza (`arquitetura`) e o logo da Órbo traçado do arquivo original |
| `src/demos/orboai` | Telas do Órbo AI: Órbita, oportunidades, entradas, teses e projeção |
| `src/lib/voz.ts` | Toca o áudio gravado; a voz do navegador é só reserva |
| `src/lib/falas.ts` | Tudo o que o site fala. Nada é falado fora desta lista |
| `public/audio` | Um MP3 por fala, gravado na ElevenLabs (modelo eleven_v4) |

## Publicar

O site é estático: não usa banco, servidor nem variável de ambiente.

| Item | Valor |
|---|---|
| Comando | `npm ci` e `npm run build` |
| Pasta a publicar | `dist` |
| Node | 22.12 ou mais novo |
| Endereço oficial | `https://orbo.com.br/` |

- Servir na raiz do domínio, com HTTPS.
- Levar `www.orbo.com.br`, `site.orbo.com.br` e `www.site.orbo.com.br` para `https://orbo.com.br/` com redirecionamento 301. Hoje o `orbo.com.br` aponta para o site antigo no Wix.
- Não mexer nos registros MX e TXT do domínio: são do e-mail na Zoho.
- O endereço oficial está em `index.html`, `privacidade.html`, `public/robots.txt` e `public/sitemap.xml`. Se mudar, trocar nos quatro.
- A prévia do link no WhatsApp usa `public/img/compartilhar.jpg` e só aparece com o site no endereço oficial.

## Regras

- Nada nas demonstrações chama os sistemas reais. Não há chave, banco nem login aqui.
- Não usar nome, dado ou tela de cliente. CPFs e processos têm dígito verificador errado e os telefones usam DDD 00.
- Na tese do ICMS, as fontes 1 a 3 existem de verdade. Se mudar o texto, confira antes.
- A câmera do LiveSpeak só liga no clique e a imagem não sai do navegador.

## Vozes

Mudou o texto de uma fala? O nome do arquivo muda junto, e `npm run falas` mostra o que falta gravar. Grave na ElevenLabs com a mesma voz e salve com o nome indicado.

| Personagem | Voz na ElevenLabs |
|---|---|
| Órbita | Juno |
| Ana (InfoJudiciais) | Sofia |
| Marina / James (LiveSpeak) | Carolina / Chris |
| Paula (Office Room) | Fernanda, Natural Conversations |
| Bia, Cauã, Noemi, Igor, Lena, Otto | Mariana, Pedro, Prister, Caio, Raquel, Lilson |