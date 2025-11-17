// kruskal.js - Algorithme de Kruskal avec étapes détaillées Union-Find

class KruskalAlgorithm {
    constructor(graph) {
        this.graph = graph;
        this.steps = [];
        this.mst = [];
        this.totalWeight = 0;
    }

    execute() {
        this.steps = [];
        this.mst = [];
        this.totalWeight = 0;

        const startTime = performance.now();

        // Étape 1: Initialisation
        this.steps.push({
            type: 'init',
            description: 'Initialisation: Trier toutes les arêtes par poids croissant',
            edges: [],
            mst: [],
            rejected: [],
            cycle: [],
            dataStructure: 'Préparation du tri des arêtes...'
        });

        // Étape 2: Tri des arêtes
        const edges = [...this.graph.getEdges()].sort((a, b) => a.weight - b.weight);
        
        this.steps.push({
            type: 'sort',
            description: `Arêtes triées par poids: ${edges.map(e => `(${e.from}-${e.to}:${e.weight})`).join(', ')}`,
            edges: [],
            mst: [],
            rejected: [],
            cycle: [],
            dataStructure: this.formatEdgeList(edges)
        });

        // Étape 3: Initialiser Union-Find
        const n = this.graph.getVertices().length;
        const uf = new UnionFind(n);
        
        this.steps.push({
            type: 'union-find-init',
            description: `Initialisation Union-Find: ${n} ensembles disjoints, chaque sommet est sa propre racine`,
            edges: [],
            mst: [],
            rejected: [],
            cycle: [],
            dataStructure: this.formatUnionFind(uf, `Initialisation:\nChaque sommet i a parent[i] = i\nChaque sommet a rank[i] = 0`)
        });

        const rejected = [];
        const cycleEdges = [];

        // Étape 4: Traiter chaque arête
        for (let i = 0; i < edges.length; i++) {
            const edge = edges[i];
            
            // Examiner l'arête
            this.steps.push({
                type: 'examine',
                description: `📌 Examiner l'arête (${edge.from}, ${edge.to}) avec poids ${edge.weight}`,
                edges: [edge],
                mst: [...this.mst],
                rejected: [...rejected],
                cycle: [],
                dataStructure: `Arête actuelle: (${edge.from}, ${edge.to}) - Poids: ${edge.weight}\n\nVérification: les sommets ${edge.from} et ${edge.to} sont-ils déjà connectés?`
            });

            // FIND détaillé pour le premier sommet
            this.steps.push({
                type: 'find-start',
                description: `🔍 FIND(${edge.from}): Recherche de la racine du sommet ${edge.from}`,
                edges: [edge],
                mst: [...this.mst],
                rejected: [...rejected],
                cycle: [],
                dataStructure: this.formatUnionFind(uf, `Recherche de la racine de ${edge.from}...`)
            });

            const findSteps1 = [];
            const root1 = uf.findWithSteps(edge.from, findSteps1);
            
            // Afficher chaque étape du FIND
            findSteps1.forEach(step => {
                this.steps.push({
                    type: 'find-step',
                    description: step.description,
                    edges: [edge],
                    mst: [...this.mst],
                    rejected: [...rejected],
                    cycle: [],
                    dataStructure: this.formatUnionFind(uf, step.detail)
                });
            });

            this.steps.push({
                type: 'find-result',
                description: `✓ FIND(${edge.from}) = ${root1}`,
                edges: [edge],
                mst: [...this.mst],
                rejected: [...rejected],
                cycle: [],
                dataStructure: this.formatUnionFind(uf, `Racine de ${edge.from}: ${root1}`)
            });

            // FIND détaillé pour le deuxième sommet
            this.steps.push({
                type: 'find-start',
                description: `🔍 FIND(${edge.to}): Recherche de la racine du sommet ${edge.to}`,
                edges: [edge],
                mst: [...this.mst],
                rejected: [...rejected],
                cycle: [],
                dataStructure: this.formatUnionFind(uf, `Recherche de la racine de ${edge.to}...`)
            });

            const findSteps2 = [];
            const root2 = uf.findWithSteps(edge.to, findSteps2);
            
            findSteps2.forEach(step => {
                this.steps.push({
                    type: 'find-step',
                    description: step.description,
                    edges: [edge],
                    mst: [...this.mst],
                    rejected: [...rejected],
                    cycle: [],
                    dataStructure: this.formatUnionFind(uf, step.detail)
                });
            });

            this.steps.push({
                type: 'find-result',
                description: `✓ FIND(${edge.to}) = ${root2}`,
                edges: [edge],
                mst: [...this.mst],
                rejected: [...rejected],
                cycle: [],
                dataStructure: this.formatUnionFind(uf, `Racine de ${edge.to}: ${root2}`)
            });

            // Comparaison des racines
            if (root1 === root2) {
                // Cycle détecté
                rejected.push(edge);
                cycleEdges.push(edge);
                
                this.steps.push({
                    type: 'reject',
                    description: `❌ REJET: Les racines sont identiques (${root1} = ${root2})\nL'arête (${edge.from}, ${edge.to}) créerait un cycle!`,
                    edges: [edge],
                    mst: [...this.mst],
                    rejected: [...rejected],
                    cycle: [edge],
                    dataStructure: this.formatUnionFind(uf, `CYCLE DÉTECTÉ!\nFIND(${edge.from}) = ${root1}\nFIND(${edge.to}) = ${root2}\n${root1} = ${root2} → même ensemble → REJET`)
                });
            } else {
                // Les racines sont différentes, on peut faire l'union
                this.steps.push({
                    type: 'union-start',
                    description: `✓ Les racines sont différentes (${root1} ≠ ${root2})\nOn peut ajouter l'arête au MST!`,
                    edges: [edge],
                    mst: [...this.mst],
                    rejected: [...rejected],
                    cycle: [],
                    dataStructure: this.formatUnionFind(uf, `FIND(${edge.from}) = ${root1}\nFIND(${edge.to}) = ${root2}\n${root1} ≠ ${root2} → ensembles différents → OK!`)
                });

                // Ajouter l'arête au MST
                this.mst.push(edge);
                this.totalWeight += edge.weight;
                
                this.steps.push({
                    type: 'add-to-mst',
                    description: `➕ Ajout de l'arête (${edge.from}, ${edge.to}) au MST\nPoids ajouté: ${edge.weight}\nPoids total: ${this.totalWeight}`,
                    edges: [edge],
                    mst: [...this.mst],
                    rejected: [...rejected],
                    cycle: [],
                    dataStructure: `MST:\n${this.mst.map(e => `(${e.from}-${e.to}): ${e.weight}`).join('\n')}\n\nPoids total: ${this.totalWeight}`
                });

                // UNION détaillée
                this.steps.push({
                    type: 'union-operation',
                    description: `🔗 UNION(${root1}, ${root2}): Fusion des deux ensembles`,
                    edges: [edge],
                    mst: [...this.mst],
                    rejected: [...rejected],
                    cycle: [],
                    dataStructure: this.formatUnionFind(uf, `Avant UNION:\nrank[${root1}] = ${uf.rank[root1]}\nrank[${root2}] = ${uf.rank[root2]}`)
                });

                const unionSteps = [];
                uf.unionWithSteps(edge.from, edge.to, unionSteps);
                
                unionSteps.forEach(step => {
                    this.steps.push({
                        type: 'union-step',
                        description: step.description,
                        edges: [edge],
                        mst: [...this.mst],
                        rejected: [...rejected],
                        cycle: [],
                        dataStructure: this.formatUnionFind(uf, step.detail)
                    });
                });

                this.steps.push({
                    type: 'union-complete',
                    description: `✓ UNION terminée: les ensembles de ${edge.from} et ${edge.to} sont maintenant fusionnés`,
                    edges: [edge],
                    mst: [...this.mst],
                    rejected: [...rejected],
                    cycle: [],
                    dataStructure: this.formatUnionFind(uf, `Après UNION: les sommets sont dans le même ensemble`)
                });
            }

            // Si MST complet (n-1 arêtes)
            if (this.mst.length === n - 1) {
                this.steps.push({
                    type: 'mst-complete-check',
                    description: `🎯 MST complet! Nous avons ${this.mst.length} arêtes pour ${n} sommets (n-1 = ${n-1})`,
                    edges: [],
                    mst: [...this.mst],
                    rejected: [...rejected],
                    cycle: [],
                    dataStructure: `MST final:\n${this.mst.map(e => `(${e.from}-${e.to}): ${e.weight}`).join('\n')}\n\nPoids total: ${this.totalWeight}`
                });
                break;
            }
        }

        const endTime = performance.now();
        const executionTime = (endTime - startTime).toFixed(3);

        // Étape finale
        this.steps.push({
            type: 'complete',
            description: `✅ Algorithme de Kruskal terminé!\n\nRésultat:\n- Poids total MST: ${this.totalWeight}\n- Nombre d'arêtes: ${this.mst.length}\n- Temps d'exécution: ${executionTime}ms`,
            edges: [],
            mst: [...this.mst],
            rejected: [...rejected],
            cycle: [],
            dataStructure: `MST FINAL:\n\n${this.mst.map((e, i) => `${i+1}. (${e.from}-${e.to}): ${e.weight}`).join('\n')}\n\nPoids total: ${this.totalWeight}\nArêtes rejetées: ${rejected.length}`
        });

        return {
            mst: this.mst,
            totalWeight: this.totalWeight,
            steps: this.steps,
            executionTime: executionTime
        };
    }

    formatEdgeList(edges) {
        return 'Arêtes triées par poids:\n' + edges.map((e, i) => 
            `${i + 1}. (${e.from}-${e.to}): ${e.weight}`
        ).join('\n');
    }

    formatUnionFind(uf, header = '') {
        const state = uf.getState();
        let result = header ? header + '\n\n' : '';
        result += '═══ UNION-FIND ═══\n\n';
        result += 'Parent: [' + state.parent.join(', ') + ']\n';
        result += 'Rank:   [' + state.rank.join(', ') + ']\n\n';
        
        // Afficher les ensembles
        const sets = new Map();
        state.parent.forEach((parent, i) => {
            const root = this.findRoot(i, state.parent);
            if (!sets.has(root)) {
                sets.set(root, []);
            }
            sets.get(root).push(i);
        });
        
        result += '═══ ENSEMBLES ═══\n';
        let setNum = 1;
        sets.forEach((members, root) => {
            result += `Ensemble ${setNum} (racine=${root}): {${members.join(', ')}}\n`;
            setNum++;
        });
        
        return result;
    }

    findRoot(x, parent) {
        while (parent[x] !== x) {
            x = parent[x];
        }
        return x;
    }

    getComplexity() {
        const e = this.graph.getEdges().length;
        return `O(E log E) = O(${e} log ${e})`;
    }
}
