// graph.js - Gestion du graphe et structures de données

class Graph {
    constructor() {
        this.vertices = [];
        this.edges = [];
        this.adjacencyList = new Map();
    }

    addVertex(id, x, y) {
        this.vertices.push({ id, x, y });
        this.adjacencyList.set(id, []);
    }

    addEdge(from, to, weight) {
        const edge = { from, to, weight, id: `${from}-${to}` };
        this.edges.push(edge);
        this.adjacencyList.get(from).push({ to, weight });
        this.adjacencyList.get(to).push({ to: from, weight });
    }

    getVertices() {
        return this.vertices;
    }

    getEdges() {
        return this.edges;
    }

    getNeighbors(vertexId) {
        return this.adjacencyList.get(vertexId) || [];
    }

    clear() {
        this.vertices = [];
        this.edges = [];
        this.adjacencyList.clear();
    }
}

// Union-Find (Disjoint Set Union) pour Kruskal avec étapes détaillées
class UnionFind {
    constructor(size) {
        this.parent = Array.from({ length: size }, (_, i) => i);
        this.rank = Array(size).fill(0);
    }

    // Find avec compression de chemin ET enregistrement des étapes
    findWithSteps(x, steps) {
        const path = [];
        let current = x;
        
        // Remonter jusqu'à la racine
        while (this.parent[current] !== current) {
            path.push(current);
            current = this.parent[current];
        }
        
        const root = current;
        
        // Si le chemin est direct (parent[x] = root), une seule étape
        if (path.length === 0) {
            steps.push({
                description: `${x} est déjà une racine (parent[${x}] = ${x})`,
                detail: `parent[${x}] = ${x}\n${x} est sa propre racine!`
            });
            return root;
        }
        
        if (path.length === 1) {
            steps.push({
                description: `parent[${x}] = ${root}, ${x} pointe directement vers sa racine`,
                detail: `Chemin: ${x} → ${root}\nRacine trouvée: ${root}`
            });
        } else {
            steps.push({
                description: `Remontée du chemin: ${x} → ${path.slice(1).join(' → ')} → ${root}`,
                detail: `Chemin complet:\n${x} → ${path.slice(1).concat([root]).join(' → ')}\n\nRacine: ${root}`
            });
        }
        
        // Compression de chemin
        for (let node of path) {
            if (this.parent[node] !== root) {
                const oldParent = this.parent[node];
                this.parent[node] = root;
                steps.push({
                    description: `🔧 Compression: parent[${node}] = ${oldParent} → ${root}`,
                    detail: `Optimisation du chemin:\nparent[${node}]: ${oldParent} → ${root}\n\nAccès futurs plus rapides!`
                });
            }
        }
        
        return root;
    }

    // Find classique (sans étapes)
    find(x) {
        if (this.parent[x] !== x) {
            this.parent[x] = this.find(this.parent[x]);
        }
        return this.parent[x];
    }

    // Union avec enregistrement des étapes
    unionWithSteps(x, y, steps) {
        const rootX = this.find(x);
        const rootY = this.find(y);

        if (rootX === rootY) {
            steps.push({
                description: `Les racines sont identiques (${rootX}), déjà dans le même ensemble`,
                detail: `rootX = rootY = ${rootX}\nPas d'union nécessaire`
            });
            return false;
        }

        // Union par rang
        if (this.rank[rootX] < this.rank[rootY]) {
            this.parent[rootX] = rootY;
            steps.push({
                description: `rank[${rootX}] (${this.rank[rootX]}) < rank[${rootY}] (${this.rank[rootY]})`,
                detail: `Attacher la racine ${rootX} à ${rootY}\nparent[${rootX}] = ${rootY}\n\nrank[${rootY}] reste ${this.rank[rootY]}`
            });
        } else if (this.rank[rootX] > this.rank[rootY]) {
            this.parent[rootY] = rootX;
            steps.push({
                description: `rank[${rootX}] (${this.rank[rootX]}) > rank[${rootY}] (${this.rank[rootY]})`,
                detail: `Attacher la racine ${rootY} à ${rootX}\nparent[${rootY}] = ${rootX}\n\nrank[${rootX}] reste ${this.rank[rootX]}`
            });
        } else {
            this.parent[rootY] = rootX;
            this.rank[rootX]++;
            steps.push({
                description: `rank[${rootX}] = rank[${rootY}] = ${this.rank[rootY]}`,
                detail: `Rangs égaux!\n\nAttacher ${rootY} à ${rootX}\nparent[${rootY}] = ${rootX}\n\nIncrementer rank[${rootX}]: ${this.rank[rootX] - 1} → ${this.rank[rootX]}`
            });
        }
        
        return true;
    }

    // Union classique (sans étapes)
    union(x, y) {
        const rootX = this.find(x);
        const rootY = this.find(y);

        if (rootX === rootY) {
            return false;
        }

        if (this.rank[rootX] < this.rank[rootY]) {
            this.parent[rootX] = rootY;
        } else if (this.rank[rootX] > this.rank[rootY]) {
            this.parent[rootY] = rootX;
        } else {
            this.parent[rootY] = rootX;
            this.rank[rootX]++;
        }
        
        return true;
    }

    getState() {
        return {
            parent: [...this.parent],
            rank: [...this.rank]
        };
    }
}

// Générateur de graphe aléatoire
class GraphGenerator {
    static generateRandomGraph(numVertices, edgeDensity) {
        const graph = new Graph();
        const canvasWidth = 700;
        const canvasHeight = 500;
        const margin = 50;

        // Générer les sommets en cercle pour une meilleure visualisation
        const centerX = canvasWidth / 2;
        const centerY = canvasHeight / 2;
        const radius = Math.min(canvasWidth, canvasHeight) / 2 - margin;

        for (let i = 0; i < numVertices; i++) {
            const angle = (2 * Math.PI * i) / numVertices - Math.PI / 2;
            const x = centerX + radius * Math.cos(angle);
            const y = centerY + radius * Math.sin(angle);
            graph.addVertex(i, x, y);
        }

        // Générer les arêtes
        const maxEdges = (numVertices * (numVertices - 1)) / 2;
        const numEdges = Math.floor((maxEdges * edgeDensity) / 100);
        const edgeSet = new Set();

        // S'assurer que le graphe est connexe (arbre couvrant minimal)
        const visited = new Set([0]);
        for (let i = 1; i < numVertices; i++) {
            const from = Array.from(visited)[Math.floor(Math.random() * visited.size)];
            const weight = Math.floor(Math.random() * 20) + 1;
            graph.addEdge(from, i, weight);
            edgeSet.add(`${Math.min(from, i)}-${Math.max(from, i)}`);
            visited.add(i);
        }

        // Ajouter des arêtes supplémentaires
        while (edgeSet.size < numEdges) {
            const from = Math.floor(Math.random() * numVertices);
            const to = Math.floor(Math.random() * numVertices);
            if (from !== to) {
                const edgeKey = `${Math.min(from, to)}-${Math.max(from, to)}`;
                if (!edgeSet.has(edgeKey)) {
                    const weight = Math.floor(Math.random() * 20) + 1;
                    graph.addEdge(from, to, weight);
                    edgeSet.add(edgeKey);
                }
            }
        }

        return graph;
    }
}

// Visualiseur de graphe
class GraphRenderer {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.vertexRadius = 25;
        this.colors = {
            vertex: '#3498db',
            vertexBorder: '#2c3e50',
            edge: '#2c3e50',
            edgeExamining: '#3498db',
            edgeMST: '#27ae60',
            edgeRejected: '#95a5a6',
            edgeCycle: '#e74c3c',
            text: '#ffffff',
            weight: '#2c3e50'
        };
    }

    clear() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }

    drawGraph(graph, highlightedEdges = [], mstEdges = [], rejectedEdges = [], cycleEdges = []) {
        this.clear();
        
        // Dessiner les arêtes
        graph.getEdges().forEach(edge => {
            let color = this.colors.edge;
            let lineWidth = 2;

            if (cycleEdges.some(e => this.edgesEqual(e, edge))) {
                color = this.colors.edgeCycle;
                lineWidth = 4;
            } else if (mstEdges.some(e => this.edgesEqual(e, edge))) {
                color = this.colors.edgeMST;
                lineWidth = 4;
            } else if (highlightedEdges.some(e => this.edgesEqual(e, edge))) {
                color = this.colors.edgeExamining;
                lineWidth = 3;
            } else if (rejectedEdges.some(e => this.edgesEqual(e, edge))) {
                color = this.colors.edgeRejected;
                lineWidth = 2;
            }

            this.drawEdge(graph.getVertices()[edge.from], graph.getVertices()[edge.to], edge.weight, color, lineWidth);
        });

        // Dessiner les sommets
        graph.getVertices().forEach(vertex => {
            this.drawVertex(vertex);
        });
    }

    drawEdge(from, to, weight, color, lineWidth) {
        this.ctx.strokeStyle = color;
        this.ctx.lineWidth = lineWidth;
        this.ctx.beginPath();
        this.ctx.moveTo(from.x, from.y);
        this.ctx.lineTo(to.x, to.y);
        this.ctx.stroke();

        // Dessiner le poids au milieu de l'arête
        const midX = (from.x + to.x) / 2;
        const midY = (from.y + to.y) / 2;
        
        this.ctx.fillStyle = 'white';
        this.ctx.beginPath();
        this.ctx.arc(midX, midY, 15, 0, 2 * Math.PI);
        this.ctx.fill();
        
        this.ctx.fillStyle = this.colors.weight;
        this.ctx.font = 'bold 12px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillText(weight, midX, midY);
    }

    drawVertex(vertex) {
        // Cercle du sommet
        this.ctx.fillStyle = this.colors.vertex;
        this.ctx.strokeStyle = this.colors.vertexBorder;
        this.ctx.lineWidth = 3;
        this.ctx.beginPath();
        this.ctx.arc(vertex.x, vertex.y, this.vertexRadius, 0, 2 * Math.PI);
        this.ctx.fill();
        this.ctx.stroke();

        // Label du sommet
        this.ctx.fillStyle = this.colors.text;
        this.ctx.font = 'bold 16px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillText(vertex.id, vertex.x, vertex.y);
    }

    edgesEqual(edge1, edge2) {
        return (edge1.from === edge2.from && edge1.to === edge2.to) ||
               (edge1.from === edge2.to && edge1.to === edge2.from);
    }
}
