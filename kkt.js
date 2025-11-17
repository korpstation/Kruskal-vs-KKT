// kkt.js - Algorithme Karger-Klein-Tarjan complet avec Borůvka

class KargerKleinTarjanAlgorithm {
    constructor(graph) {
        this.graph = graph;
        this.steps = [];
        this.mst = [];
        this.totalWeight = 0;
        this.stepCounter = 0;
    }

    execute() {
        this.steps = [];
        this.mst = [];
        this.totalWeight = 0;
        this.stepCounter = 0;

        const startTime = performance.now();

        // Étape 1: Introduction
        this.addStep('init', 
            '🚀 Algorithme Karger-Klein-Tarjan (Temps Linéaire Attendu)',
            [], [], [], [],
            `KKT utilise 3 phases principales:
1. BORŮVKA: Réduction du graphe (arêtes sûres)
2. ÉCHANTILLONNAGE: Réduction probabiliste
3. FILTRAGE: Élimination des arêtes inutiles

Complexité attendue: O(E + V) linéaire!`
        );

        const n = this.graph.getVertices().length;
        const edges = [...this.graph.getEdges()];

        // PHASE 1: BORŮVKA (quelques étapes)
        this.addStep('phase1-start',
            '═══ PHASE 1: ÉTAPES DE BORŮVKA ═══',
            [], [], [], [],
            `Phase de Borůvka:
- Pour chaque composante, trouver l'arête la plus légère sortante
- Ces arêtes sont SÛRES (forcément dans le MST)
- Contracter ces arêtes pour réduire le graphe

Nombre de sommets initial: ${n}
Nombre d'arêtes initial: ${edges.length}`
        );

        // Exécuter 2 étapes de Borůvka
        let currentEdges = [...edges];
        let uf = new UnionFind(n);
        const boruvkaEdges = [];
        const numBoruvkaSteps = Math.min(2, Math.ceil(Math.log2(n)));

        for (let step = 0; step < numBoruvkaSteps; step++) {
            this.addStep('boruvka-step-start',
                `📍 Étape Borůvka ${step + 1}/${numBoruvkaSteps}`,
                [], [...this.mst], [], [],
                `Recherche de l'arête la plus légère pour chaque composante...
Composantes actuelles: ${this.countComponents(uf, n)}`
            );

            // Trouver l'arête minimale pour chaque composante
            const minEdges = new Map(); // root -> meilleure arête

            for (let edge of currentEdges) {
                const root1 = uf.find(edge.from);
                const root2 = uf.find(edge.to);

                if (root1 !== root2) {
                    // Arête sortante pour root1
                    if (!minEdges.has(root1) || edge.weight < minEdges.get(root1).weight) {
                        minEdges.set(root1, edge);
                    }
                    // Arête sortante pour root2
                    if (!minEdges.has(root2) || edge.weight < minEdges.get(root2).weight) {
                        minEdges.set(root2, edge);
                    }
                }
            }

            this.addStep('boruvka-found',
                `✓ Trouvé ${minEdges.size} arêtes minimales (une par composante)`,
                Array.from(minEdges.values()), [...this.mst], [], [],
                `Arêtes sélectionnées:\n${Array.from(minEdges.values()).map(e => 
                    `(${e.from}-${e.to}): ${e.weight}`).join('\n')}\n\nCes arêtes sont SÛRES!`
            );

            // Ajouter ces arêtes au MST et faire les unions
            const addedThisRound = [];
            for (let edge of minEdges.values()) {
                const root1 = uf.find(edge.from);
                const root2 = uf.find(edge.to);
                
                if (root1 !== root2) {
                    this.mst.push(edge);
                    boruvkaEdges.push(edge);
                    this.totalWeight += edge.weight;
                    addedThisRound.push(edge);
                    uf.union(edge.from, edge.to);

                    this.addStep('boruvka-add',
                        `➕ Arête SÛRE ajoutée: (${edge.from}, ${edge.to}) poids ${edge.weight}`,
                        [edge], [...this.mst], [], [],
                        `Arête sûre Borůvka!\nPoids total: ${this.totalWeight}\n\n` + 
                        this.formatUnionFind(uf)
                    );
                }
            }

            this.addStep('boruvka-round-complete',
                `✓ Étape Borůvka ${step + 1} terminée: ${addedThisRound.length} arêtes ajoutées`,
                [], [...this.mst], [], [],
                `Composantes restantes: ${this.countComponents(uf, n)}\n` +
                `Arêtes dans MST: ${this.mst.length}\n\n` +
                `Réduction: ${n} → ${this.countComponents(uf, n)} composantes`
            );

            // Si MST complet
            if (this.mst.length === n - 1) {
                break;
            }
        }

        const componentsAfterBoruvka = this.countComponents(uf, n);

        this.addStep('boruvka-complete',
            `✅ Phase Borůvka terminée!`,
            [], [...this.mst], [], [],
            `Résultat de Borůvka:
- Arêtes sûres ajoutées: ${boruvkaEdges.length}
- Composantes: ${n} → ${componentsAfterBoruvka}
- Facteur de réduction: ${(n / componentsAfterBoruvka).toFixed(2)}×

Le graphe est maintenant plus petit pour les phases suivantes!`
        );

        // Si MST déjà complet
        if (this.mst.length === n - 1) {
            const endTime = performance.now();
            const executionTime = (endTime - startTime).toFixed(3);
            
            this.addStep('complete',
                `✅ MST complet après Borůvka!`,
                [], [...this.mst], [], [],
                `MST FINAL:\n${this.mst.map((e, i) => `${i+1}. (${e.from}-${e.to}): ${e.weight}`).join('\n')}\n\nPoids: ${this.totalWeight}\nTemps: ${executionTime}ms`
            );

            return {
                mst: this.mst,
                totalWeight: this.totalWeight,
                steps: this.steps,
                executionTime: executionTime
            };
        }

        // PHASE 2: ÉCHANTILLONNAGE
        this.addStep('phase2-start',
            '═══ PHASE 2: ÉCHANTILLONNAGE ALÉATOIRE ═══',
            [], [...this.mst], [], [],
            `Objectif: Réduire le nombre d'arêtes via échantillonnage probabiliste

Arêtes non encore traitées: ${currentEdges.filter(e => {
                const r1 = uf.find(e.from);
                const r2 = uf.find(e.to);
                return r1 !== r2;
            }).length}

Probabilité d'échantillonnage: p = 1/2 (50%)`
        );

        // Filtrer les arêtes qui connectent des composantes différentes
        const remainingEdges = currentEdges.filter(e => {
            const r1 = uf.find(e.from);
            const r2 = uf.find(e.to);
            return r1 !== r2;
        });

        this.addStep('filter-edges',
            `Filtrage: ${remainingEdges.length} arêtes restantes entre composantes différentes`,
            [], [...this.mst], [], [],
            `Arêtes candidates:\n${remainingEdges.map(e => `(${e.from}-${e.to}): ${e.weight}`).join('\n')}`
        );

        // Échantillonnage aléatoire (p = 1/2)
        const samplingProb = 0.5;
        const sampledEdges = [];
        const notSampledEdges = [];

        for (let edge of remainingEdges) {
            if (Math.random() < samplingProb) {
                sampledEdges.push(edge);
            } else {
                notSampledEdges.push(edge);
            }
        }

        this.addStep('sampling-result',
            `🎲 Échantillonnage terminé: ${sampledEdges.length}/${remainingEdges.length} arêtes sélectionnées`,
            sampledEdges, [...this.mst], [], [],
            `Arêtes échantillonnées (p=0.5):\n${sampledEdges.map(e => `(${e.from}-${e.to}): ${e.weight}`).join('\n')}\n\n` +
            `Non échantillonnées: ${notSampledEdges.length}`
        );

        // PHASE 3: MST sur l'échantillon
        this.addStep('phase3-start',
            '═══ PHASE 3: MST SUR L\'ÉCHANTILLON ═══',
            [], [...this.mst], [], [],
            `Calcul d'un MST sur les ${sampledEdges.length} arêtes échantillonnées
Cela nous donnera un MST partiel T_s

Utilisation de Kruskal sur l'échantillon...`
        );

        // Calculer MST sur l'échantillon (Kruskal simplifié)
        const sampleMST = this.kruskalOnSample(sampledEdges, uf);

        this.addStep('sample-mst-complete',
            `✓ MST de l'échantillon T_s calculé: ${sampleMST.length} arêtes`,
            [], sampleMST, [], [],
            `MST de l'échantillon:\n${sampleMST.map(e => `(${e.from}-${e.to}): ${e.weight}`).join('\n')}\n\n` +
            `Ce MST partiel va servir à filtrer les arêtes inutiles!`
        );

        // PHASE 4: FILTRAGE
        this.addStep('phase4-start',
            '═══ PHASE 4: FILTRAGE DES ARÊTES ═══',
            [], [...this.mst], [], [],
            `Utilisation du MST échantillon T_s pour filtrer les arêtes

Pour chaque arête non échantillonnée e = (u,v):
1. Chercher le chemin u→v dans T_s
2. Trouver w_max = poids max sur ce chemin
3. Si weight(e) > w_max → REJETER e (trop lourde)
4. Sinon → GARDER e

Arêtes à filtrer: ${notSampledEdges.length}`
        );

        // Construire la structure pour requêtes de chemin
        const sampleGraph = this.buildGraphFromEdges(sampleMST, n);
        const filteredEdges = [];
        const rejected = [];

        for (let edge of notSampledEdges) {
            const root1 = uf.find(edge.from);
            const root2 = uf.find(edge.to);

            // Si déjà connectés dans l'union-find de Borůvka, rejeter
            if (root1 === root2) {
                rejected.push(edge);
                this.addStep('filter-reject-connected',
                    `❌ Arête (${edge.from}, ${edge.to}) rejetée: déjà connectée par Borůvka`,
                    [edge], [...this.mst], [...rejected], [edge],
                    `Les sommets sont déjà dans la même composante\nFIND(${edge.from}) = FIND(${edge.to}) = ${root1}`
                );
                continue;
            }

            // Chercher le chemin dans le MST échantillon
            const path = this.findPath(sampleGraph, edge.from, edge.to, n);

            if (!path) {
                // Pas de chemin dans T_s, garder l'arête
                filteredEdges.push(edge);
                this.addStep('filter-keep-no-path',
                    `✓ Arête (${edge.from}, ${edge.to}) gardée: pas de chemin dans T_s`,
                    [edge], [...this.mst], [...rejected], [],
                    `Pas de chemin entre ${edge.from} et ${edge.to} dans le MST échantillon\n→ L'arête peut être utile, on la garde`
                );
            } else {
                // Chemin existe, calculer le poids max
                const maxWeight = Math.max(...path.map(e => e.weight));
                
                this.addStep('filter-check-path',
                    `🔍 Arête (${edge.from}, ${edge.to}): Chemin trouvé dans T_s`,
                    [edge], [...this.mst], [...rejected], [],
                    `Chemin dans T_s: ${path.map(e => `(${e.from}-${e.to}):${e.weight}`).join(' → ')}\n\n` +
                    `Poids max sur le chemin: ${maxWeight}\n` +
                    `Poids de l'arête: ${edge.weight}\n\n` +
                    `Comparaison: ${edge.weight} ${edge.weight > maxWeight ? '>' : '≤'} ${maxWeight}`
                );

                if (edge.weight > maxWeight) {
                    // Rejeter: trop lourde
                    rejected.push(edge);
                    this.addStep('filter-reject-heavy',
                        `❌ REJET: ${edge.weight} > ${maxWeight}`,
                        [edge], [...this.mst], [...rejected], [edge],
                        `L'arête (${edge.from}, ${edge.to}) est plus lourde que toutes les arêtes du chemin\n\n` +
                        `Preuve: Si on l'ajoutait au MST, on pourrait remplacer une arête du chemin (≤${maxWeight}) par cette arête (${edge.weight})\n` +
                        `Cela augmenterait le poids → pas optimal → REJETER!`
                    );
                } else {
                    // Garder: peut être utile
                    filteredEdges.push(edge);
                    this.addStep('filter-keep-light',
                        `✓ GARDE: ${edge.weight} ≤ ${maxWeight}`,
                        [edge], [...this.mst], [...rejected], [],
                        `L'arête peut être dans le MST final\nOn la garde pour vérification finale`
                    );
                }
            }
        }

        this.addStep('filtering-complete',
            `✅ Filtrage terminé!`,
            [], [...this.mst], [...rejected], [],
            `Résultat du filtrage:
- Arêtes gardées: ${filteredEdges.length}
- Arêtes rejetées: ${rejected.length}

Réduction: ${notSampledEdges.length} → ${filteredEdges.length} arêtes

Les arêtes rejetées ne peuvent PAS être dans le MST!`
        );

        // PHASE 5: MST FINAL
        this.addStep('phase5-start',
            '═══ PHASE 5: CONSTRUCTION DU MST FINAL ═══',
            [], [...this.mst], [...rejected], [],
            `Combiner:
1. Arêtes sûres de Borůvka (${boruvkaEdges.length})
2. Arêtes du MST échantillon (${sampleMST.length})
3. Arêtes filtrées (${filteredEdges.length})

Vérification finale avec Union-Find...`
        );

        // Ajouter les arêtes du MST échantillon qui ne sont pas déjà dans le MST
        for (let edge of sampleMST) {
            const root1 = uf.find(edge.from);
            const root2 = uf.find(edge.to);

            if (root1 !== root2) {
                this.mst.push(edge);
                this.totalWeight += edge.weight;
                uf.union(edge.from, edge.to);

                this.addStep('final-add-sample',
                    `➕ Ajout arête échantillon: (${edge.from}, ${edge.to}) poids ${edge.weight}`,
                    [edge], [...this.mst], [...rejected], [],
                    `Poids total: ${this.totalWeight}\n\n` + this.formatUnionFind(uf)
                );
            }
        }

        // Vérifier les arêtes filtrées
        const sortedFiltered = filteredEdges.sort((a, b) => a.weight - b.weight);
        
        for (let edge of sortedFiltered) {
            const root1 = uf.find(edge.from);
            const root2 = uf.find(edge.to);

            this.addStep('final-check',
                `🔍 Vérification arête (${edge.from}, ${edge.to}) poids ${edge.weight}`,
                [edge], [...this.mst], [...rejected], [],
                `FIND(${edge.from}) = ${root1}\nFIND(${edge.to}) = ${root2}\n${root1 === root2 ? 'Même ensemble → cycle' : 'Ensembles différents → OK'}`
            );

            if (root1 === root2) {
                rejected.push(edge);
                this.addStep('final-reject',
                    `❌ Rejet: cycle détecté`,
                    [edge], [...this.mst], [...rejected], [edge],
                    this.formatUnionFind(uf)
                );
            } else {
                this.mst.push(edge);
                this.totalWeight += edge.weight;
                uf.union(edge.from, edge.to);

                this.addStep('final-add',
                    `➕ Ajout au MST: (${edge.from}, ${edge.to}) poids ${edge.weight}`,
                    [edge], [...this.mst], [...rejected], [],
                    `Poids total: ${this.totalWeight}\n\n` + this.formatUnionFind(uf)
                );
            }

            if (this.mst.length === n - 1) {
                break;
            }
        }

        const endTime = performance.now();
        const executionTime = (endTime - startTime).toFixed(3);

        // Étape finale
        this.addStep('complete',
            `✅ Algorithme KKT terminé!`,
            [], [...this.mst], [...rejected], [],
            `═══ RÉSULTAT FINAL ═══

MST complet:
${this.mst.map((e, i) => `${i+1}. (${e.from}-${e.to}): ${e.weight}`).join('\n')}

Poids total: ${this.totalWeight}
Nombre d'arêtes: ${this.mst.length}
Arêtes rejetées: ${rejected.length}
Temps d'exécution: ${executionTime}ms

═══ RÉCAPITULATIF KKT ═══
Phase 1 (Borůvka): ${boruvkaEdges.length} arêtes sûres
Phase 2 (Échantillonnage): ${sampledEdges.length}/${remainingEdges.length} arêtes
Phase 3 (MST échantillon): ${sampleMST.length} arêtes
Phase 4 (Filtrage): ${rejected.length - (notSampledEdges.length - filteredEdges.length)} rejetées
Phase 5 (Final): ${this.mst.length} arêtes total

Complexité: O(E + V) temps linéaire attendu!`
        );

        return {
            mst: this.mst,
            totalWeight: this.totalWeight,
            steps: this.steps,
            executionTime: executionTime
        };
    }

    addStep(type, description, edges, mst, rejected, cycle, dataStructure) {
        this.stepCounter++;
        this.steps.push({
            type: type,
            description: `[${this.stepCounter}] ${description}`,
            edges: edges,
            mst: mst,
            rejected: rejected,
            cycle: cycle,
            dataStructure: dataStructure || ''
        });
    }

    countComponents(uf, n) {
        const roots = new Set();
        for (let i = 0; i < n; i++) {
            roots.add(uf.find(i));
        }
        return roots.size;
    }

    kruskalOnSample(edges, uf) {
        const sortedEdges = [...edges].sort((a, b) => a.weight - b.weight);
        const mst = [];
        const tempUf = new UnionFind(this.graph.getVertices().length);
        
        // Copier l'état de uf
        for (let i = 0; i < uf.parent.length; i++) {
            tempUf.parent[i] = uf.parent[i];
            tempUf.rank[i] = uf.rank[i];
        }

        for (let edge of sortedEdges) {
            const root1 = tempUf.find(edge.from);
            const root2 = tempUf.find(edge.to);

            if (root1 !== root2) {
                mst.push(edge);
                tempUf.union(edge.from, edge.to);
            }
        }

        return mst;
    }

    buildGraphFromEdges(edges, n) {
        const adj = Array.from({ length: n }, () => []);
        for (let edge of edges) {
            adj[edge.from].push({ to: edge.to, weight: edge.weight, edge: edge });
            adj[edge.to].push({ to: edge.from, weight: edge.weight, edge: edge });
        }
        return adj;
    }

    findPath(graph, start, end, n) {
        const visited = new Array(n).fill(false);
        const parent = new Array(n).fill(null);
        const queue = [start];
        visited[start] = true;

        while (queue.length > 0) {
            const u = queue.shift();
            
            if (u === end) {
                // Reconstruire le chemin
                const path = [];
                let current = end;
                while (parent[current] !== null) {
                    path.unshift(parent[current].edge);
                    current = parent[current].from;
                }
                return path;
            }

            for (let neighbor of graph[u]) {
                if (!visited[neighbor.to]) {
                    visited[neighbor.to] = true;
                    parent[neighbor.to] = { from: u, edge: neighbor.edge };
                    queue.push(neighbor.to);
                }
            }
        }

        return null; // Pas de chemin
    }

    formatUnionFind(uf) {
        const state = uf.getState();
        let result = '═══ UNION-FIND ═══\n\n';
        result += 'Parent: [' + state.parent.join(', ') + ']\n';
        result += 'Rank:   [' + state.rank.join(', ') + ']\n\n';
        
        const sets = new Map();
        state.parent.forEach((parent, i) => {
            const root = this.findRoot(i, state.parent);
            if (!sets.has(root)) {
                sets.set(root, []);
            }
            sets.get(root).push(i);
        });
        
        result += '═══ COMPOSANTES ═══\n';
        let setNum = 1;
        sets.forEach((members, root) => {
            result += `C${setNum} (racine=${root}): {${members.join(', ')}}\n`;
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
        const v = this.graph.getVertices().length;
        return `O(E + V) = O(${e} + ${v}) (temps linéaire attendu)`;
    }
}
