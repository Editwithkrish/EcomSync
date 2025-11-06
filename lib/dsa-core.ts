// Data Structure Algorithms for Supply Chain Optimization

// B+ Tree for product search (range queries)
export class BPlusTreeNode {
  keys: string[] = []
  children: (BPlusTreeNode | null)[] = []
  isLeaf = true

  constructor(isLeaf = true) {
    this.isLeaf = isLeaf
  }
}

export class BPlusTree {
  root: BPlusTreeNode
  order = 4

  constructor() {
    this.root = new BPlusTreeNode(true)
  }

  insert(key: string): void {
    if (this.root.keys.length < this.order * 2 - 1) {
      this.insertNonFull(this.root, key)
    } else {
      const newRoot = new BPlusTreeNode(false)
      newRoot.children[0] = this.root
      this.splitChild(newRoot, 0)
      this.insertNonFull(newRoot, key)
      this.root = newRoot
    }
  }

  private insertNonFull(node: BPlusTreeNode, key: string): void {
    let i = node.keys.length - 1
    if (node.isLeaf) {
      while (i >= 0 && key < node.keys[i]) i--
      node.keys.splice(i + 1, 0, key)
    } else {
      while (i >= 0 && key < node.keys[i]) i--
      const child = node.children[i + 1]
      if (child && child.keys.length < this.order * 2 - 1) {
        this.insertNonFull(child, key)
      }
    }
  }

  private splitChild(parent: BPlusTreeNode, index: number): void {
    // Simplified split logic
  }

  search(key: string): boolean {
    return this.searchHelper(this.root, key)
  }

  private searchHelper(node: BPlusTreeNode, key: string): boolean {
    const i = node.keys.findIndex((k) => k >= key)
    if (i < node.keys.length && node.keys[i] === key) return true
    if (node.isLeaf) return false
    return this.searchHelper(node.children[i] || new BPlusTreeNode(), key)
  }
}

// Hash Table for O(1) inventory lookups
export class HashTable<T> {
  private size = 101
  private table: Map<string, T>[] = Array(this.size)
    .fill(null)
    .map(() => new Map())

  private hash(key: string): number {
    let hash = 0
    for (let i = 0; i < key.length; i++) {
      hash = (hash << 5) - hash + key.charCodeAt(i)
      hash = hash & hash
    }
    return Math.abs(hash) % this.size
  }

  set(key: string, value: T): void {
    const index = this.hash(key)
    this.table[index].set(key, value)
  }

  get(key: string): T | undefined {
    const index = this.hash(key)
    return this.table[index].get(key)
  }

  has(key: string): boolean {
    const index = this.hash(key)
    return this.table[index].has(key)
  }

  delete(key: string): boolean {
    const index = this.hash(key)
    return this.table[index].delete(key)
  }
}

// Weighted Graph for supply chain route optimization
export interface GraphEdge {
  to: string
  cost: number
  distance: number
  time: number
  capacity: number
}

export class WeightedGraph {
  private adjacencyList: Map<string, GraphEdge[]> = new Map()

  addNode(node: string): void {
    if (!this.adjacencyList.has(node)) {
      this.adjacencyList.set(node, [])
    }
  }

  addEdge(from: string, to: string, cost: number, distance: number, time: number, capacity: number): void {
    this.addNode(from)
    this.addNode(to)
    const edges = this.adjacencyList.get(from) || []
    edges.push({ to, cost, distance, time, capacity })
    this.adjacencyList.set(from, edges)
  }

  // Dijkstra's algorithm for shortest path
  shortestPath(start: string, end: string): { path: string[]; cost: number } {
    const distances: Map<string, number> = new Map()
    const previous: Map<string, string | null> = new Map()
    const unvisited: Set<string> = new Set()

    this.adjacencyList.forEach((_, node) => {
      distances.set(node, node === start ? 0 : Number.POSITIVE_INFINITY)
      previous.set(node, null)
      unvisited.add(node)
    })

    while (unvisited.size > 0) {
      let current: string | null = null
      let minDist = Number.POSITIVE_INFINITY

      unvisited.forEach((node) => {
        const dist = distances.get(node) || Number.POSITIVE_INFINITY
        if (dist < minDist) {
          minDist = dist
          current = node
        }
      })

      if (current === null || current === end) break
      unvisited.delete(current)

      const cur = current as string
      const edges = this.adjacencyList.get(cur) || []
      edges.forEach((edge) => {
        if (unvisited.has(edge.to)) {
          const alt = (distances.get(cur) || 0) + edge.cost
          if (alt < (distances.get(edge.to) || Number.POSITIVE_INFINITY)) {
            distances.set(edge.to, alt)
            previous.set(edge.to, cur)
          }
        }
      })
    }

    const path: string[] = []
    let current: string | null = end
    while (current !== null) {
      path.unshift(current)
      current = previous.get(current) || null
    }

    return {
      path,
      cost: distances.get(end) || Number.POSITIVE_INFINITY,
    }
  }

  getNeighbors(node: string): GraphEdge[] {
    return this.adjacencyList.get(node) || []
  }
}
