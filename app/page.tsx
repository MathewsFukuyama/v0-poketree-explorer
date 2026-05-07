"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  TreePine,
  Search,
  Plus,
  Trash2,
  Play,
  Square,
  ChevronRight,
  Layers,
  ArrowDown,
  ArrowUp,
  Zap,
  Droplets,
  Flame,
  Leaf,
  Bug,
  Ghost,
  Mountain,
  Sparkles,
  Moon,
  Shield,
  Brain,
  Wind,
  Snowflake,
  CircleDot,
  Info,
  Hash,
  Ruler,
  BarChart3,
  Trees,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";

// ==================== TYPES ====================
type PokemonNode = {
  id: string;
  name: string;
  image: string;
  types: string[];
  children: PokemonNode[];
};

// ==================== INITIAL DATA - FOREST (Multiple Independent Trees) ====================
const initialForest: PokemonNode[] = [
  // Bulbasaur Evolution Chain
  {
    id: "1",
    name: "Bulbasaur",
    image:
      "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/1.png",
    types: ["Grass", "Poison"],
    children: [
      {
        id: "2",
        name: "Ivysaur",
        image:
          "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/2.png",
        types: ["Grass", "Poison"],
        children: [
          {
            id: "3",
            name: "Venusaur",
            image:
              "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/3.png",
            types: ["Grass", "Poison"],
            children: [],
          },
        ],
      },
    ],
  },
  // Pikachu Evolution Chain
  {
    id: "25",
    name: "Pikachu",
    image:
      "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/25.png",
    types: ["Electric"],
    children: [
      {
        id: "26",
        name: "Raichu",
        image:
          "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/26.png",
        types: ["Electric"],
        children: [],
      },
    ],
  },
  // Eevee Evolution Chain (Branching)
  {
    id: "133",
    name: "Eevee",
    image:
      "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/133.png",
    types: ["Normal"],
    children: [
      {
        id: "134",
        name: "Vaporeon",
        image:
          "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/134.png",
        types: ["Water"],
        children: [],
      },
      {
        id: "135",
        name: "Jolteon",
        image:
          "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/135.png",
        types: ["Electric"],
        children: [],
      },
      {
        id: "136",
        name: "Flareon",
        image:
          "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/136.png",
        types: ["Fire"],
        children: [],
      },
    ],
  },
];

// ==================== HELPER FUNCTIONS ====================
const typeColors: Record<string, { bg: string; icon: React.ElementType }> = {
  Grass: { bg: "bg-green-500/20 text-green-400 border-green-500/50", icon: Leaf },
  Poison: { bg: "bg-purple-500/20 text-purple-400 border-purple-500/50", icon: Ghost },
  Normal: { bg: "bg-gray-400/20 text-gray-300 border-gray-400/50", icon: CircleDot },
  Water: { bg: "bg-blue-500/20 text-blue-400 border-blue-500/50", icon: Droplets },
  Electric: { bg: "bg-yellow-400/20 text-yellow-300 border-yellow-400/50", icon: Zap },
  Fire: { bg: "bg-orange-500/20 text-orange-400 border-orange-500/50", icon: Flame },
  Ice: { bg: "bg-cyan-400/20 text-cyan-300 border-cyan-400/50", icon: Snowflake },
  Fighting: { bg: "bg-red-600/20 text-red-400 border-red-600/50", icon: Shield },
  Ground: { bg: "bg-amber-600/20 text-amber-400 border-amber-600/50", icon: Mountain },
  Flying: { bg: "bg-indigo-400/20 text-indigo-300 border-indigo-400/50", icon: Wind },
  Psychic: { bg: "bg-pink-500/20 text-pink-400 border-pink-500/50", icon: Brain },
  Bug: { bg: "bg-lime-500/20 text-lime-400 border-lime-500/50", icon: Bug },
  Rock: { bg: "bg-stone-500/20 text-stone-400 border-stone-500/50", icon: Mountain },
  Ghost: { bg: "bg-violet-600/20 text-violet-400 border-violet-600/50", icon: Ghost },
  Dragon: { bg: "bg-indigo-600/20 text-indigo-400 border-indigo-600/50", icon: Sparkles },
  Dark: { bg: "bg-zinc-700/20 text-zinc-300 border-zinc-600/50", icon: Moon },
  Steel: { bg: "bg-slate-400/20 text-slate-300 border-slate-400/50", icon: Shield },
  Fairy: { bg: "bg-pink-400/20 text-pink-300 border-pink-400/50", icon: Sparkles },
};

// Tree utility functions - Updated for Forest
function countNodesInTree(node: PokemonNode): number {
  return 1 + node.children.reduce((sum, child) => sum + countNodesInTree(child), 0);
}

function countNodesInForest(forest: PokemonNode[]): number {
  return forest.reduce((sum, tree) => sum + countNodesInTree(tree), 0);
}

function getTreeHeight(node: PokemonNode): number {
  if (node.children.length === 0) return 0;
  return 1 + Math.max(...node.children.map(getTreeHeight));
}

function getForestMaxHeight(forest: PokemonNode[]): number {
  if (forest.length === 0) return 0;
  return Math.max(...forest.map(getTreeHeight));
}

function findNodeDepthInTree(
  root: PokemonNode,
  targetId: string,
  depth: number = 0
): number {
  if (root.id === targetId) return depth;
  for (const child of root.children) {
    const found = findNodeDepthInTree(child, targetId, depth + 1);
    if (found !== -1) return found;
  }
  return -1;
}

function findNodeDepthInForest(forest: PokemonNode[], targetId: string): number {
  for (const tree of forest) {
    const depth = findNodeDepthInTree(tree, targetId);
    if (depth !== -1) return depth;
  }
  return -1;
}

function getLocalHeight(node: PokemonNode): number {
  if (node.children.length === 0) return 0;
  return 1 + Math.max(...node.children.map(getLocalHeight));
}

function findNodeInTree(root: PokemonNode, id: string): PokemonNode | null {
  if (root.id === id) return root;
  for (const child of root.children) {
    const found = findNodeInTree(child, id);
    if (found) return found;
  }
  return null;
}

function findNodeInForest(forest: PokemonNode[], id: string): PokemonNode | null {
  for (const tree of forest) {
    const found = findNodeInTree(tree, id);
    if (found) return found;
  }
  return null;
}

function searchByNameInTree(
  root: PokemonNode,
  name: string
): { node: PokemonNode; path: string[]; treeIndex: number } | null {
  const searchLower = name.toLowerCase();

  function search(
    node: PokemonNode,
    path: string[]
  ): { node: PokemonNode; path: string[] } | null {
    const newPath = [...path, node.id];
    if (node.name.toLowerCase().includes(searchLower)) {
      return { node, path: newPath };
    }
    for (const child of node.children) {
      const found = search(child, newPath);
      if (found) return found;
    }
    return null;
  }

  const result = search(root, []);
  return result ? { ...result, treeIndex: -1 } : null;
}

function searchByNameInForest(
  forest: PokemonNode[],
  name: string
): { node: PokemonNode; path: string[]; treeIndex: number } | null {
  for (let i = 0; i < forest.length; i++) {
    const result = searchByNameInTree(forest[i], name);
    if (result) {
      return { ...result, treeIndex: i };
    }
  }
  return null;
}

// Traversal functions - Updated for Forest
function preOrderTraversal(node: PokemonNode): PokemonNode[] {
  const result: PokemonNode[] = [node];
  for (const child of node.children) {
    result.push(...preOrderTraversal(child));
  }
  return result;
}

function preOrderForest(forest: PokemonNode[]): PokemonNode[] {
  return forest.flatMap((tree) => preOrderTraversal(tree));
}

function postOrderTraversal(node: PokemonNode): PokemonNode[] {
  const result: PokemonNode[] = [];
  for (const child of node.children) {
    result.push(...postOrderTraversal(child));
  }
  result.push(node);
  return result;
}

function postOrderForest(forest: PokemonNode[]): PokemonNode[] {
  return forest.flatMap((tree) => postOrderTraversal(tree));
}

function bfsTraversal(root: PokemonNode): PokemonNode[] {
  const result: PokemonNode[] = [];
  const queue: PokemonNode[] = [root];
  while (queue.length > 0) {
    const node = queue.shift()!;
    result.push(node);
    queue.push(...node.children);
  }
  return result;
}

function bfsForest(forest: PokemonNode[]): PokemonNode[] {
  // BFS across all trees - visit all roots first, then their children level by level
  const result: PokemonNode[] = [];
  const queue: PokemonNode[] = [...forest];
  while (queue.length > 0) {
    const node = queue.shift()!;
    result.push(node);
    queue.push(...node.children);
  }
  return result;
}

// Deep clone helper
function cloneTree(node: PokemonNode): PokemonNode {
  return {
    ...node,
    children: node.children.map(cloneTree),
  };
}

function cloneForest(forest: PokemonNode[]): PokemonNode[] {
  return forest.map(cloneTree);
}

// Check if node is a root in the forest
function isRootNode(forest: PokemonNode[], nodeId: string): boolean {
  return forest.some((tree) => tree.id === nodeId);
}

// ==================== POKEMON TYPE BADGE COMPONENT ====================
function TypeBadge({ type }: { type: string }) {
  const config = typeColors[type] || typeColors.Normal;
  const Icon = config.icon;
  return (
    <Badge
      variant="outline"
      className={`${config.bg} border text-xs px-1.5 py-0.5 gap-1`}
    >
      <Icon className="w-3 h-3" />
      {type}
    </Badge>
  );
}

// ==================== TREE NODE COMPONENT ====================
function TreeNodeComponent({
  node,
  selectedId,
  highlightedIds,
  visitedId,
  pathIds,
  onSelect,
  isRoot = false,
}: {
  node: PokemonNode;
  selectedId: string | null;
  highlightedIds: Set<string>;
  visitedId: string | null;
  pathIds: Set<string>;
  onSelect: (node: PokemonNode) => void;
  isRoot?: boolean;
}) {
  const isSelected = selectedId === node.id;
  const isHighlighted = highlightedIds.has(node.id);
  const isVisited = visitedId === node.id;
  const isInPath = pathIds.has(node.id);

  return (
    <div className="flex flex-col items-center">
      <div className={`${!isRoot ? "tree-node-container" : ""}`}>
        <motion.div
          layout
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.8 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => onSelect(node)}
          className={`
            relative cursor-pointer rounded-xl p-2 transition-all duration-300
            glass border
            ${isSelected ? "border-neon-blue glow-blue" : "border-border/50"}
            ${isVisited ? "border-neon-red glow-red" : ""}
            ${isInPath && !isVisited ? "border-neon-green glow-green" : ""}
            ${isHighlighted ? "border-neon-blue glow-blue" : ""}
            hover:border-neon-blue/50
          `}
        >
          <div className="flex flex-col items-center gap-1">
            <div className="relative">
              <img
                src={node.image}
                alt={node.name}
                className="w-16 h-16 pixelated"
                style={{ imageRendering: "pixelated" }}
              />
              {isVisited && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute -top-1 -right-1 bg-neon-red rounded-full p-0.5"
                >
                  <Play className="w-3 h-3 text-white fill-white" />
                </motion.div>
              )}
              {isRoot && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute -top-1 -left-1 bg-neon-yellow rounded-full p-0.5"
                >
                  <TreePine className="w-3 h-3 text-black" />
                </motion.div>
              )}
            </div>
            <span className="text-xs font-medium text-foreground text-center max-w-20 truncate">
              {node.name}
            </span>
            <div className="flex flex-wrap gap-0.5 justify-center">
              {node.types.map((type) => (
                <TypeBadge key={type} type={type} />
              ))}
            </div>
          </div>
        </motion.div>
      </div>

      {node.children.length > 0 && (
        <div className="mt-5 tree-children-container pt-5">
          <div className="flex gap-4 justify-center">
            <AnimatePresence>
              {node.children.map((child) => (
                <motion.div
                  key={child.id}
                  layout
                  className="tree-child-wrapper pt-5"
                >
                  <TreeNodeComponent
                    node={child}
                    selectedId={selectedId}
                    highlightedIds={highlightedIds}
                    visitedId={visitedId}
                    pathIds={pathIds}
                    onSelect={onSelect}
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      )}
    </div>
  );
}

// ==================== MAIN COMPONENT ====================
export default function PokeTreeExplorer() {
  const [forest, setForest] = useState<PokemonNode[]>(() => cloneForest(initialForest));
  const [selectedNode, setSelectedNode] = useState<PokemonNode | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResult, setSearchResult] = useState<{
    node: PokemonNode;
    path: string[];
    treeIndex: number;
  } | null>(null);
  const [searchExecuted, setSearchExecuted] = useState(false);

  // Traversal state
  const [traversalType, setTraversalType] = useState<
    "preorder" | "postorder" | "bfs" | null
  >(null);
  const [visitedNodes, setVisitedNodes] = useState<PokemonNode[]>([]);
  const [currentVisitIndex, setCurrentVisitIndex] = useState(-1);
  const [isTraversing, setIsTraversing] = useState(false);
  const traversalIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Insert form state
  const [newNodeName, setNewNodeName] = useState("");
  const [newNodeId, setNewNodeId] = useState("");
  const [newNodeType, setNewNodeType] = useState("Normal");

  // Computed values
  const totalNodes = countNodesInForest(forest);
  const maxHeight = getForestMaxHeight(forest);
  const numberOfTrees = forest.length;

  // Get current visited node ID for highlighting
  const currentVisitedId =
    currentVisitIndex >= 0 && currentVisitIndex < visitedNodes.length
      ? visitedNodes[currentVisitIndex].id
      : null;

  // Get highlighted IDs (all visited so far in traversal)
  const highlightedIds = new Set(
    visitedNodes.slice(0, currentVisitIndex + 1).map((n) => n.id)
  );

  // Get path IDs for search highlighting
  const pathIds = new Set(searchResult?.path || []);

  // Cleanup interval on unmount
  useEffect(() => {
    return () => {
      if (traversalIntervalRef.current) {
        clearInterval(traversalIntervalRef.current);
      }
    };
  }, []);

  // Start traversal animation
  const startTraversal = useCallback(
    (type: "preorder" | "postorder" | "bfs") => {
      // Clear any existing traversal
      if (traversalIntervalRef.current) {
        clearInterval(traversalIntervalRef.current);
      }

      setTraversalType(type);
      setSearchResult(null);

      let nodes: PokemonNode[];
      switch (type) {
        case "preorder":
          nodes = preOrderForest(forest);
          break;
        case "postorder":
          nodes = postOrderForest(forest);
          break;
        case "bfs":
          nodes = bfsForest(forest);
          break;
      }

      setVisitedNodes(nodes);
      setCurrentVisitIndex(-1);
      setIsTraversing(true);

      let index = 0;
      traversalIntervalRef.current = setInterval(() => {
        if (index < nodes.length) {
          setCurrentVisitIndex(index);
          index++;
        } else {
          if (traversalIntervalRef.current) {
            clearInterval(traversalIntervalRef.current);
          }
          setIsTraversing(false);
        }
      }, 500);
    },
    [forest]
  );

  // Stop traversal
  const stopTraversal = useCallback(() => {
    if (traversalIntervalRef.current) {
      clearInterval(traversalIntervalRef.current);
    }
    setIsTraversing(false);
    setTraversalType(null);
    setVisitedNodes([]);
    setCurrentVisitIndex(-1);
  }, []);

  // Search handler
  const handleSearch = useCallback(() => {
    if (!searchQuery.trim()) {
      setSearchResult(null);
      setSearchExecuted(false);
      return;
    }
    stopTraversal();
    setSearchExecuted(true);
    const result = searchByNameInForest(forest, searchQuery);
    setSearchResult(result);
    if (result) {
      setSelectedNode(result.node);
    }
  }, [searchQuery, forest, stopTraversal]);

  // Clear search
  const clearSearch = useCallback(() => {
    setSearchQuery("");
    setSearchResult(null);
    setSearchExecuted(false);
  }, []);

  // Insert new node
  const handleInsert = useCallback(() => {
    if (!selectedNode || !newNodeName.trim() || !newNodeId.trim()) return;

    const newNode: PokemonNode = {
      id: newNodeId,
      name: newNodeName,
      image: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${newNodeId}.png`,
      types: [newNodeType],
      children: [],
    };

    setForest((prevForest) => {
      const newForest = cloneForest(prevForest);
      for (const tree of newForest) {
        const targetNode = findNodeInTree(tree, selectedNode.id);
        if (targetNode) {
          targetNode.children.push(newNode);
          break;
        }
      }
      return newForest;
    });

    setNewNodeName("");
    setNewNodeId("");
    setNewNodeType("Normal");
  }, [selectedNode, newNodeName, newNodeId, newNodeType]);

  // Delete node
  const handleDelete = useCallback(() => {
    if (!selectedNode) return;

    // Check if it's a root node
    const isRoot = isRootNode(forest, selectedNode.id);

    if (isRoot) {
      // Remove the entire tree from the forest
      setForest((prevForest) => {
        return prevForest.filter((tree) => tree.id !== selectedNode.id);
      });
    } else {
      // Remove node from its parent
      setForest((prevForest) => {
        const newForest = cloneForest(prevForest);

        function removeNode(node: PokemonNode): boolean {
          const index = node.children.findIndex(
            (child) => child.id === selectedNode.id
          );
          if (index !== -1) {
            node.children.splice(index, 1);
            return true;
          }
          for (const child of node.children) {
            if (removeNode(child)) return true;
          }
          return false;
        }

        for (const tree of newForest) {
          if (removeNode(tree)) break;
        }
        return newForest;
      });
    }

    setSelectedNode(null);
  }, [selectedNode, forest]);

  // Get metrics for selected node
  const selectedNodeDepth = selectedNode
    ? findNodeDepthInForest(forest, selectedNode.id)
    : 0;
  const selectedNodeDegree = selectedNode ? selectedNode.children.length : 0;
  const selectedNodeLocalHeight = selectedNode
    ? getLocalHeight(selectedNode)
    : 0;
  const selectedNodeIsRoot = selectedNode
    ? isRootNode(forest, selectedNode.id)
    : false;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="glass border-b border-border/50 px-6 py-4">
        <div className="flex items-center justify-between max-w-[1800px] mx-auto">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-neon-blue/20 border border-neon-blue/50">
              <Trees className="w-6 h-6 text-neon-blue" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">
                PokéTree Explorer
              </h1>
              <p className="text-xs text-muted-foreground">
                Visualizador Interativo de Floresta de Árvores N-árias
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-secondary/50 border border-border/50">
              <Trees className="w-4 h-4 text-neon-yellow" />
              <span className="text-sm text-muted-foreground">Árvores:</span>
              <span className="text-sm font-bold text-foreground">
                {numberOfTrees}
              </span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-secondary/50 border border-border/50">
              <BarChart3 className="w-4 h-4 text-neon-blue" />
              <span className="text-sm text-muted-foreground">Altura Máx:</span>
              <span className="text-sm font-bold text-foreground">
                {maxHeight}
              </span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-secondary/50 border border-border/50">
              <Hash className="w-4 h-4 text-neon-red" />
              <span className="text-sm text-muted-foreground">Nós:</span>
              <span className="text-sm font-bold text-foreground">
                {totalNodes}
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar */}
        <aside className="w-80 glass border-r border-border/50 p-4 flex flex-col gap-4 overflow-y-auto">
          {/* Traversals */}
          <Card className="bg-card/50 border-border/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <Layers className="w-4 h-4 text-neon-blue" />
                Travessias (Floresta)
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="grid grid-cols-2 gap-2">
                <Button
                  size="sm"
                  variant={traversalType === "preorder" ? "default" : "secondary"}
                  onClick={() => startTraversal("preorder")}
                  disabled={isTraversing}
                  className="text-xs"
                >
                  <ArrowDown className="w-3 h-3 mr-1" />
                  Pré-ordem
                </Button>
                <Button
                  size="sm"
                  variant={traversalType === "postorder" ? "default" : "secondary"}
                  onClick={() => startTraversal("postorder")}
                  disabled={isTraversing}
                  className="text-xs"
                >
                  <ArrowUp className="w-3 h-3 mr-1" />
                  Pós-ordem
                </Button>
              </div>
              <Button
                size="sm"
                variant={traversalType === "bfs" ? "default" : "secondary"}
                onClick={() => startTraversal("bfs")}
                disabled={isTraversing}
                className="w-full text-xs"
              >
                <ChevronRight className="w-3 h-3 mr-1" />
                BFS (Largura)
              </Button>

              {isTraversing && (
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={stopTraversal}
                  className="w-full text-xs"
                >
                  <Square className="w-3 h-3 mr-1" />
                  Parar
                </Button>
              )}

              {/* Visited nodes list */}
              {visitedNodes.length > 0 && (
                <div className="mt-3 p-2 rounded-lg bg-secondary/30 border border-border/30 max-h-40 overflow-y-auto">
                  <p className="text-xs text-muted-foreground mb-2">
                    Nós Visitados ({currentVisitIndex + 1}/{visitedNodes.length}):
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {visitedNodes
                      .slice(0, currentVisitIndex + 1)
                      .map((node, i) => (
                        <Badge
                          key={`${node.id}-${i}`}
                          variant="outline"
                          className={`text-xs ${
                            i === currentVisitIndex
                              ? "bg-neon-red/20 border-neon-red text-neon-red"
                              : "bg-secondary/50"
                          }`}
                        >
                          {node.name.split(" ")[0]}
                        </Badge>
                      ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Search */}
          <Card className="bg-card/50 border-border/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <Search className="w-4 h-4 text-neon-green" />
                Busca por Nome
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex gap-2">
                <Input
                  placeholder="Ex: Pikachu"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                  className="text-sm bg-secondary/30 border-border/50"
                />
                <Button size="sm" onClick={handleSearch}>
                  <Search className="w-4 h-4" />
                </Button>
              </div>
              {searchResult && (
                <div className="p-2 rounded-lg bg-neon-green/10 border border-neon-green/30">
                  <p className="text-xs text-neon-green">
                    Encontrado: {searchResult.node.name}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Caminho: {searchResult.path.length} nós
                  </p>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={clearSearch}
                    className="text-xs mt-1 h-6"
                  >
                    Limpar
                  </Button>
                </div>
              )}
              {searchExecuted && !searchResult && (
                <p className="text-xs text-destructive">Pokémon não encontrado na floresta</p>
              )}
            </CardContent>
          </Card>

          {/* Insert */}
          <Card className="bg-card/50 border-border/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <Plus className="w-4 h-4 text-neon-blue" />
                Inserir Filho
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {selectedNode ? (
                <>
                  <p className="text-xs text-muted-foreground">
                    Pai selecionado:{" "}
                    <span className="text-foreground font-medium">
                      {selectedNode.name}
                    </span>
                  </p>
                  <Input
                    placeholder="ID do Pokémon (1-1010)"
                    value={newNodeId}
                    onChange={(e) => setNewNodeId(e.target.value)}
                    className="text-sm bg-secondary/30 border-border/50"
                  />
                  <Input
                    placeholder="Nome do Pokémon"
                    value={newNodeName}
                    onChange={(e) => setNewNodeName(e.target.value)}
                    className="text-sm bg-secondary/30 border-border/50"
                  />
                  <select
                    value={newNodeType}
                    onChange={(e) => setNewNodeType(e.target.value)}
                    className="w-full text-sm p-2 rounded-md bg-secondary/30 border border-border/50 text-foreground"
                  >
                    {Object.keys(typeColors).map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                  <Button
                    size="sm"
                    onClick={handleInsert}
                    disabled={!newNodeName.trim() || !newNodeId.trim()}
                    className="w-full"
                  >
                    <Plus className="w-4 h-4 mr-1" />
                    Inserir
                  </Button>
                </>
              ) : (
                <p className="text-xs text-muted-foreground italic">
                  Selecione um nó para inserir um filho
                </p>
              )}
            </CardContent>
          </Card>
        </aside>

        {/* Center - Forest View */}
        <main className="flex-1 overflow-auto p-6">
          <div className="min-w-max flex gap-12 justify-center items-start">
            {forest.map((tree, index) => (
              <div key={tree.id} className="flex flex-col items-center">
                <Badge className="mb-3 bg-neon-yellow/20 text-neon-yellow border-neon-yellow/50">
                  Árvore {index + 1}
                </Badge>
                <TreeNodeComponent
                  node={tree}
                  selectedId={selectedNode?.id || null}
                  highlightedIds={highlightedIds}
                  visitedId={currentVisitedId}
                  pathIds={pathIds}
                  onSelect={setSelectedNode}
                  isRoot
                />
              </div>
            ))}
          </div>
        </main>

        {/* Right Sidebar */}
        <aside className="w-80 glass border-l border-border/50 p-4 flex flex-col gap-4 overflow-y-auto">
          {/* Selected Node Details */}
          <Card className="bg-card/50 border-border/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <Info className="w-4 h-4 text-neon-blue" />
                Detalhes do Nó
              </CardTitle>
            </CardHeader>
            <CardContent>
              {selectedNode ? (
                <div className="space-y-4">
                  <div className="flex flex-col items-center gap-2">
                    <div className="p-3 rounded-xl bg-secondary/30 border border-border/30">
                      <img
                        src={selectedNode.image}
                        alt={selectedNode.name}
                        className="w-24 h-24"
                        style={{ imageRendering: "pixelated" }}
                      />
                    </div>
                    <h3 className="text-lg font-bold text-foreground">
                      {selectedNode.name}
                    </h3>
                    <div className="flex gap-1">
                      {selectedNode.types.map((type) => (
                        <TypeBadge key={type} type={type} />
                      ))}
                    </div>
                    {selectedNodeIsRoot && (
                      <Badge className="bg-neon-yellow/20 text-neon-yellow border-neon-yellow/50">
                        Raiz da Árvore
                      </Badge>
                    )}
                  </div>

                  {/* Metrics */}
                  <div className="grid grid-cols-3 gap-2">
                    <div className="p-2 rounded-lg bg-secondary/30 border border-border/30 text-center">
                      <p className="text-xs text-muted-foreground">Grau</p>
                      <p className="text-lg font-bold text-neon-blue">
                        {selectedNodeDegree}
                      </p>
                    </div>
                    <div className="p-2 rounded-lg bg-secondary/30 border border-border/30 text-center">
                      <p className="text-xs text-muted-foreground">
                        Profundidade
                      </p>
                      <p className="text-lg font-bold text-neon-red">
                        {selectedNodeDepth}
                      </p>
                    </div>
                    <div className="p-2 rounded-lg bg-secondary/30 border border-border/30 text-center">
                      <p className="text-xs text-muted-foreground">Altura</p>
                      <p className="text-lg font-bold text-neon-green">
                        {selectedNodeLocalHeight}
                      </p>
                    </div>
                  </div>

                  {/* Delete button */}
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={handleDelete}
                    className="w-full"
                  >
                    <Trash2 className="w-4 h-4 mr-1" />
                    {selectedNodeIsRoot ? "Excluir Árvore" : "Excluir Nó"}
                  </Button>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground italic text-center py-8">
                  Clique em um nó para ver os detalhes
                </p>
              )}
            </CardContent>
          </Card>

          {/* Educational Card */}
          <Card className="bg-card/50 border-border/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <Ruler className="w-4 h-4 text-neon-yellow" />
                Conceitos
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="forest" className="w-full">
                <TabsList className="w-full grid grid-cols-3 bg-secondary/30">
                  <TabsTrigger value="forest" className="text-xs">
                    Floresta
                  </TabsTrigger>
                  <TabsTrigger value="terms" className="text-xs">
                    Termos
                  </TabsTrigger>
                  <TabsTrigger value="traversals" className="text-xs">
                    Travessias
                  </TabsTrigger>
                </TabsList>
                <TabsContent value="forest" className="mt-2 space-y-2">
                  <div className="p-2 rounded-lg bg-neon-blue/10 border border-neon-blue/30">
                    <div className="flex items-center gap-2 mb-1">
                      <TreePine className="w-4 h-4 text-neon-blue" />
                      <p className="text-xs font-medium text-neon-blue">Árvore</p>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Estrutura hierárquica com uma única raiz. Cada nó tem um pai (exceto a raiz) e zero ou mais filhos.
                    </p>
                  </div>
                  <div className="p-2 rounded-lg bg-neon-yellow/10 border border-neon-yellow/30">
                    <div className="flex items-center gap-2 mb-1">
                      <Trees className="w-4 h-4 text-neon-yellow" />
                      <p className="text-xs font-medium text-neon-yellow">Floresta</p>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Coleção de árvores disjuntas (sem conexões entre si). Cada árvore representa uma cadeia evolutiva independente.
                    </p>
                  </div>
                  <div className="p-2 rounded-lg bg-secondary/20">
                    <p className="text-xs font-medium text-neon-green">Por que Floresta?</p>
                    <p className="text-xs text-muted-foreground">
                      Pokémon de diferentes linhagens não compartilham ancestrais comuns. Bulbasaur, Pikachu e Eevee são raízes de suas próprias árvores evolutivas.
                    </p>
                  </div>
                </TabsContent>
                <TabsContent value="terms" className="mt-2 space-y-2">
                  <div className="p-2 rounded-lg bg-secondary/20">
                    <p className="text-xs font-medium text-neon-blue">Raiz</p>
                    <p className="text-xs text-muted-foreground">
                      Nó inicial de uma árvore, sem pai. Marcado com ícone amarelo.
                    </p>
                  </div>
                  <div className="p-2 rounded-lg bg-secondary/20">
                    <p className="text-xs font-medium text-neon-green">Folha</p>
                    <p className="text-xs text-muted-foreground">
                      Nó sem filhos. Ex: Venusaur, Raichu, Vaporeon.
                    </p>
                  </div>
                  <div className="p-2 rounded-lg bg-secondary/20">
                    <p className="text-xs font-medium text-neon-red">
                      Profundidade
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Distância do nó até a raiz da sua árvore. Raiz = 0.
                    </p>
                  </div>
                  <div className="p-2 rounded-lg bg-secondary/20">
                    <p className="text-xs font-medium text-neon-yellow">
                      Altura
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Maior distância até uma folha. Folha = 0.
                    </p>
                  </div>
                  <div className="p-2 rounded-lg bg-secondary/20">
                    <p className="text-xs font-medium text-neon-purple">Grau</p>
                    <p className="text-xs text-muted-foreground">
                      Quantidade de filhos diretos de um nó.
                    </p>
                  </div>
                </TabsContent>
                <TabsContent value="traversals" className="mt-2 space-y-2">
                  <div className="p-2 rounded-lg bg-secondary/20">
                    <p className="text-xs font-medium text-neon-blue">
                      Pré-ordem
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Visita raiz → filhos. Na floresta, processa cada árvore sequencialmente.
                    </p>
                  </div>
                  <div className="p-2 rounded-lg bg-secondary/20">
                    <p className="text-xs font-medium text-neon-green">
                      Pós-ordem
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Visita filhos → raiz. Útil para deletar estruturas recursivas.
                    </p>
                  </div>
                  <div className="p-2 rounded-lg bg-secondary/20">
                    <p className="text-xs font-medium text-neon-red">
                      BFS (Largura)
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Na floresta, visita todas as raízes primeiro, depois todos os filhos nível por nível.
                    </p>
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}
