# Acervo de Jogos Digitais

Acervo de jogos e demos gratuitos do CST em Jogos Digitais (EAD, 100% online), organizado por eixo temático e ligado às disciplinas da matriz. Atende ao Catálogo Nacional de Cursos Superiores de Tecnologia (4ª edição, 2024), que pede um acervo de jogos digitais para o curso.

Site: https://cogna-docentesti.github.io/acervo-jogos-digitais/

## Critério de seleção

1. Prioridade para jogos que rodam no navegador (HTML5/WebGL) ou em computador simples, sem instalação complexa.
2. Gratuitos: jogos gratuitos, de código aberto, "pague quanto quiser", free-to-play ou demos gratuitas. Itens pagos só entram como estudo de caso e ficam marcados.
3. Cada jogo tem um foco didático e aponta para pelo menos uma disciplina da matriz.
4. Pontos de atenção (compras no app, anúncios, chat com desconhecidos, conteúdo sensível) ficam descritos no campo `obs`.

## Eixos

| # | Eixo | Origem |
|---|------|--------|
| 1 | Game Design, Mecânicas e Física | proposta da coordenação |
| 2 | Level Design, Puzzles e Tutoriais Invisíveis | proposta da coordenação |
| 3 | Narrativa Interativa e Direção de Arte | proposta da coordenação |
| 4 | UX/UI, Acessibilidade e Jogos Sérios | proposta da coordenação |
| 5 | Demos Técnicas de Engines (Unreal, Unity, Godot) | proposta da coordenação |
| 6 | Programação, Algoritmos e IA | acrescentado para cobrir a matriz |
| 7 | Multiplayer, Dados, Negócios e Otimização | acrescentado para cobrir a matriz |
| 8 | Áudio, Ritmo e Animação | acrescentado para cobrir a matriz |

## Links por disciplina (para AVA e plano de ensino)

Cada disciplina tem um endereço próprio, no formato:

```
https://cogna-docentesti.github.io/acervo-jogos-digitais/?disciplina=CODIGO
```

Os códigos estão em `acervo.json` (campo `disciplinas`). Exemplos: `FIS` (Física Aplicada em Jogos Digitais), `UX` (UX/UI, Playtest e Acessibilidade para Jogos), `IAJ` (Inteligência Artificial para Jogos). Também é possível combinar filtros: `?eixo=E4&acesso=Navegador`.

No site, o botão "Copiar link desta seleção" gera o endereço da seleção atual, e "Baixar CSV" exporta a lista filtrada.

## Como adicionar ou editar um jogo

Todos os dados ficam em `acervo.json`. Para incluir um jogo, copie um item da lista `jogos` e preencha:

```json
{
  "id": "nome-do-jogo",
  "nome": "Nome do Jogo",
  "eixo": "E1",
  "disciplinas": ["FIS", "FGD"],
  "o_que_e": "Uma ou duas frases sobre o jogo.",
  "foco": "O que analisar no jogo, ligado ao conteúdo da disciplina.",
  "link": "https://pagina-oficial-do-jogo",
  "link_alt": "",
  "plataformas": ["Web"],
  "acesso": "Navegador",
  "modelo": "Gratuito",
  "feito_com": "",
  "obs": "",
  "origem": "sugestao"
}
```

Valores aceitos:

- `eixo`: `E1` a `E8`
- `plataformas`: `Web`, `Desktop`, `Android`, `iOS`
- `acesso`: `Navegador`, `Mobile`, `Download leve`, `Download médio`
- `modelo`: `Gratuito`, `Open source`, `Pague quanto quiser`, `Free-to-play`, `Demo gratuita`, `Pago`

Pelo GitHub: abra `acervo.json`, clique no lápis (Edit), faça a alteração e clique em "Commit changes". O site atualiza em 1 a 2 minutos. Quem não tem permissão de edição pode usar a aba Issues > "Sugerir jogo".

## Revisão semestral

1. Abrir cada link e confirmar que o jogo continua disponível e gratuito.
2. Remover ou trocar o que saiu do ar ou passou a ser pago.
3. Incluir as sugestões dos docentes (issues abertas).
4. Atualizar `verificado_em` no topo de `acervo.json`.

## Formulário pós-jogo

O site mostra um roteiro de análise em 7 perguntas (campo `roteiro`). Quando a coordenação criar o formulário oficial, coloque o endereço em `config.formulario` e o link aparece na página.

## Estrutura

```
index.html          página
style.css           estilo
app.js              filtros, mapa da matriz, links e exportação CSV
acervo.json         eixos, disciplinas, jogos, roteiro e configuração
```

Não há etapa de build. Para testar no computador: `python -m http.server` na pasta do projeto e abrir `http://localhost:8000`.
