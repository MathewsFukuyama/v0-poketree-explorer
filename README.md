# PokéTree Explorer

Visualizador interativo de árvores N-árias utilizando cadeias evolutivas de Pokémon como estrutura de dados. Ferramenta educacional para aprender conceitos de estruturas de dados de forma visual e divertida.

## API Utilizada

### PokéAPI (https://pokeapi.co)

API RESTful gratuita e open-source que fornece dados completos sobre o universo Pokémon. O projeto consome três endpoints principais:

| Endpoint | Descrição | Exemplo |
|----------|-----------|---------|
| `/pokemon/{name}` | Dados básicos do Pokémon (sprites, tipos) | `/pokemon/pikachu` |
| `/pokemon-species/{name}` | Dados da espécie (URL da cadeia evolutiva) | `/pokemon-species/pikachu` |
| `/evolution-chain/{id}` | Estrutura completa da cadeia evolutiva | `/evolution-chain/10` |

### Fluxo de Requisições

```
1. Usuário busca "Pikachu"
         ↓
2. GET /pokemon/pikachu → Obtém sprite e tipos
         ↓
3. GET /pokemon-species/pikachu → Obtém evolution_chain URL
         ↓
4. GET /evolution-chain/10 → Obtém cadeia: Pichu → Pikachu → Raichu
         ↓
5. Para cada Pokémon na cadeia: GET /pokemon/{name} → Sprites e tipos
         ↓
6. Conversão para estrutura de árvore N-ária
```

## Estrutura de Dados

### Interface do Nó

```typescript
interface PokemonNode {
  id: string;           // ID único do Pokémon na Pokédex
  name: string;         // Nome do Pokémon
  image: string;        // URL do sprite oficial
  types: string[];      // Array de tipos (ex: ["Electric"])
  children: PokemonNode[]; // Evoluções (filhos na árvore)
}
```

### Árvore N-ária

Cada cadeia evolutiva é representada como uma **árvore N-ária**, onde:

- **Raiz**: Forma base do Pokémon (ex: Bulbasaur, Pichu, Eevee)
- **Nós internos**: Evoluções intermediárias (ex: Ivysaur, Pikachu)
- **Folhas**: Evoluções finais sem filhos (ex: Venusaur, Raichu)
- **Grau do nó**: Número de evoluções possíveis (Eevee tem grau 8)

```
        Eevee (Raiz, Grau 8)
       /  |  |  |  |  |  |  \
      V   J  F  E  U  L  G   S
      ↓   ↓  ↓  ↓  ↓  ↓  ↓   ↓
    (Folhas - Grau 0, Profundidade 1)

V=Vaporeon, J=Jolteon, F=Flareon, E=Espeon,
U=Umbreon, L=Leafeon, G=Glaceon, S=Sylveon
```

### Floresta de Árvores

O sistema utiliza uma **floresta** (array de árvores independentes) para representar múltiplas cadeias evolutivas simultaneamente:

```typescript
type Forest = PokemonNode[]; // Array de raízes independentes
```

Exemplo de floresta com 3 árvores:

```
Floresta
├── Árvore 1: Bulbasaur → Ivysaur → Venusaur
├── Árvore 2: Pichu → Pikachu → Raichu
└── Árvore 3: Eevee → [8 Eeveelutions]
```

## Algoritmos Implementados

### Travessias

| Algoritmo | Ordem de Visita | Uso Educacional |
|-----------|-----------------|-----------------|
| **Pré-ordem (DFS)** | Raiz → Filhos (esq→dir) | Serialização, cópia de árvores |
| **Pós-ordem (DFS)** | Filhos (esq→dir) → Raiz | Deleção, cálculo de tamanhos |
| **BFS (Largura)** | Nível por nível | Busca por proximidade, níveis |

### Busca por Nome

Busca em profundidade (DFS) com retorno do caminho da raiz até o nó encontrado:

```typescript
function searchByName(node, query, path = []):
  if node.name contém query:
    return { node, path: [...path, node.id] }
  
  for each child in node.children:
    result = searchByName(child, query, [...path, node.id])
    if result: return result
  
  return null
```

### Métricas dos Nós

| Métrica | Fórmula | Exemplo (Pikachu na cadeia Pichu→Pikachu→Raichu) |
|---------|---------|--------------------------------------------------|
| **Grau** | Número de filhos diretos | 1 (apenas Raichu) |
| **Profundidade** | Distância até a raiz | 1 (Pichu é a raiz) |
| **Altura** | Maior caminho até uma folha | 1 (Raichu é folha) |

## Funcionalidades

- **Adicionar Pokémon**: Busca na PokéAPI e carrega a cadeia evolutiva completa
- **Travessias animadas**: Visualização passo-a-passo (500ms) com destaque do nó atual
- **Busca por nome**: Localiza Pokémon na floresta e destaca o caminho
- **Inserir filho**: Adiciona evolução customizada a qualquer nó
- **Excluir nó**: Remove nó e toda sua subárvore
- **Métricas em tempo real**: Grau, profundidade e altura do nó selecionado

## Tecnologias

- **Next.js 15** - Framework React
- **TypeScript** - Tipagem estática
- **Tailwind CSS v4** - Estilização
- **Framer Motion** - Animações
- **Lucide React** - Ícones
- **PokéAPI** - Dados dos Pokémon

## Referências

- [PokéAPI Documentation](https://pokeapi.co/docs/v2)
- [Árvores N-árias - Wikipedia](https://en.wikipedia.org/wiki/M-ary_tree)
- [Tree Traversal Algorithms](https://en.wikipedia.org/wiki/Tree_traversal)
