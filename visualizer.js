// visualizer.js - Gestion de la visualisation et de l'animation

class Visualizer {
    constructor() {
        this.graph = null;
        this.algorithm = null;
        this.currentAlgorithm = 'kruskal';
        this.steps = [];
        this.currentStep = 0;
        this.isPlaying = false;
        this.playInterval = null;
        this.animationSpeed = 1000;
        
        this.canvas = document.getElementById('graph-canvas');
        this.renderer = new GraphRenderer(this.canvas);
        
        this.setupCanvas();
    }

    setupCanvas() {
        const container = this.canvas.parentElement;
        this.canvas.width = container.clientWidth - 40;
        this.canvas.height = 500;
    }

    setGraph(graph) {
        this.graph = graph;
        this.reset();
        this.render();
    }

    setAlgorithm(algorithmType) {
        this.currentAlgorithm = algorithmType;
        this.reset();
        
        if (algorithmType === 'kruskal') {
            document.getElementById('canvas-title').textContent = 'Algorithme de Kruskal';
        } else if (algorithmType === 'kkt') {
            document.getElementById('canvas-title').textContent = 'Algorithme Karger-Klein-Tarjan';
        }
    }

    start() {
        if (!this.graph) return;

        this.stop();
        this.currentStep = 0;

        // Exécuter l'algorithme
        if (this.currentAlgorithm === 'kruskal') {
            this.algorithm = new KruskalAlgorithm(this.graph);
        } else {
            this.algorithm = new KargerKleinTarjanAlgorithm(this.graph);
        }

        const result = this.algorithm.execute();
        this.steps = result.steps;

        // Mettre à jour les statistiques
        this.updateStats(result);

        // Activer les boutons de navigation
        this.enableNavigation();

        // Afficher la première étape
        this.showStep(0);
    }

    showStep(stepIndex) {
        if (stepIndex < 0 || stepIndex >= this.steps.length) return;

        this.currentStep = stepIndex;
        const step = this.steps[stepIndex];

        // Mettre à jour le compteur d'étapes
        document.getElementById('step-counter').textContent = 
            `${stepIndex + 1} / ${this.steps.length}`;

        // Mettre à jour la description
        document.getElementById('step-description').textContent = step.description;

        // Mettre à jour les structures de données
        document.getElementById('ds-content').textContent = step.dataStructure || '';

        // Rendre le graphe avec les arêtes en surbrillance
        this.renderer.drawGraph(
            this.graph,
            step.edges || [],
            step.mst || [],
            step.rejected || [],
            step.cycle || []
        );

        // Mettre à jour les boutons
        document.getElementById('btn-prev').disabled = stepIndex === 0;
        document.getElementById('btn-next').disabled = stepIndex === this.steps.length - 1;
    }

    nextStep() {
        if (this.currentStep < this.steps.length - 1) {
            this.showStep(this.currentStep + 1);
        }
    }

    previousStep() {
        if (this.currentStep > 0) {
            this.showStep(this.currentStep - 1);
        }
    }

    play() {
        if (this.isPlaying) {
            this.stop();
            return;
        }

        if (this.steps.length === 0) {
            this.start();
        }

        this.isPlaying = true;
        document.getElementById('btn-auto').textContent = 'Pause';

        this.playInterval = setInterval(() => {
            if (this.currentStep < this.steps.length - 1) {
                this.nextStep();
            } else {
                this.stop();
            }
        }, this.animationSpeed);
    }

    stop() {
        this.isPlaying = false;
        document.getElementById('btn-auto').textContent = 'Auto Play';
        if (this.playInterval) {
            clearInterval(this.playInterval);
            this.playInterval = null;
        }
    }

    reset() {
        this.stop();
        this.steps = [];
        this.currentStep = 0;
        this.algorithm = null;

        document.getElementById('step-counter').textContent = '0 / 0';
        document.getElementById('step-description').textContent = 
            'Cliquez sur "Démarrer" pour commencer la visualisation';
        document.getElementById('ds-content').textContent = '';
        
        this.resetStats();
        this.disableNavigation();
        this.render();
    }

    render() {
        if (this.graph) {
            this.renderer.drawGraph(this.graph, [], [], [], []);
        }
    }

    updateStats(result) {
        document.getElementById('mst-weight').textContent = result.totalWeight;
        document.getElementById('mst-edges').textContent = result.mst.length;
        document.getElementById('exec-time').textContent = result.executionTime + ' ms';
        document.getElementById('complexity').textContent = this.algorithm.getComplexity();
    }

    resetStats() {
        document.getElementById('mst-weight').textContent = '-';
        document.getElementById('mst-edges').textContent = '-';
        document.getElementById('exec-time').textContent = '-';
        document.getElementById('complexity').textContent = '-';
    }

    enableNavigation() {
        document.getElementById('btn-start').disabled = false;
        document.getElementById('btn-prev').disabled = false;
        document.getElementById('btn-next').disabled = false;
        document.getElementById('btn-auto').disabled = false;
    }

    disableNavigation() {
        document.getElementById('btn-prev').disabled = true;
        document.getElementById('btn-next').disabled = true;
    }

    setAnimationSpeed(speed) {
        this.animationSpeed = speed;
        if (this.isPlaying) {
            this.stop();
            this.play();
        }
    }
}

// Comparateur d'algorithmes
class AlgorithmComparator {
    constructor() {
        this.kruskalCanvas = document.getElementById('compare-kruskal');
        this.kktCanvas = document.getElementById('compare-kkt');
        this.kruskalRenderer = new GraphRenderer(this.kruskalCanvas);
        this.kktRenderer = new GraphRenderer(this.kktCanvas);
        
        this.setupCanvases();
    }

    setupCanvases() {
        this.kruskalCanvas.width = 500;
        this.kruskalCanvas.height = 300;
        this.kktCanvas.width = 500;
        this.kktCanvas.height = 300;
    }

    compare(graph) {
        // Exécuter Kruskal
        const kruskal = new KruskalAlgorithm(graph);
        const kruskalResult = kruskal.execute();

        // Exécuter KKT
        const kkt = new KargerKleinTarjanAlgorithm(graph);
        const kktResult = kkt.execute();

        // Afficher les résultats
        this.displayComparison(graph, kruskalResult, kktResult);
    }

    displayComparison(graph, kruskalResult, kktResult) {
        // Afficher le panneau de comparaison
        document.getElementById('comparison-panel').classList.remove('hidden');

        // Rendre les graphes MST
        this.kruskalRenderer.drawGraph(graph, [], kruskalResult.mst, [], []);
        this.kktRenderer.drawGraph(graph, [], kktResult.mst, [], []);

        // Afficher les statistiques Kruskal
        const kruskalStats = document.getElementById('kruskal-stats');
        kruskalStats.innerHTML = `
            <div><strong>Poids total:</strong> <span>${kruskalResult.totalWeight}</span></div>
            <div><strong>Arêtes MST:</strong> <span>${kruskalResult.mst.length}</span></div>
            <div><strong>Temps d'exécution:</strong> <span>${kruskalResult.executionTime} ms</span></div>
            <div><strong>Étapes:</strong> <span>${kruskalResult.steps.length}</span></div>
            <div><strong>Complexité:</strong> <span>O(E log E)</span></div>
        `;

        // Afficher les statistiques KKT
        const kktStats = document.getElementById('kkt-stats');
        kktStats.innerHTML = `
            <div><strong>Poids total:</strong> <span>${kktResult.totalWeight}</span></div>
            <div><strong>Arêtes MST:</strong> <span>${kktResult.mst.length}</span></div>
            <div><strong>Temps d'exécution:</strong> <span>${kktResult.executionTime} ms</span></div>
            <div><strong>Étapes:</strong> <span>${kktResult.steps.length}</span></div>
            <div><strong>Complexité:</strong> <span>O(E + V) attendu</span></div>
        `;

        // Résumé de la comparaison
        const summary = document.getElementById('comparison-summary');
        const faster = parseFloat(kruskalResult.executionTime) < parseFloat(kktResult.executionTime) 
            ? 'Kruskal' : 'Karger-Klein-Tarjan';
        
        const speedDiff = Math.abs(
            parseFloat(kruskalResult.executionTime) - parseFloat(kktResult.executionTime)
        ).toFixed(3);

        summary.innerHTML = `
            <h4>Analyse Comparative</h4>
            <p><strong>Poids MST identique:</strong> ${kruskalResult.totalWeight === kktResult.totalWeight ? 
                '✓ Oui (comme attendu)' : '✗ Non (erreur)'}</p>
            <p><strong>Algorithme le plus rapide:</strong> ${faster} (différence: ${speedDiff} ms)</p>
            <p><strong>Efficacité théorique:</strong> 
                Karger-Klein-Tarjan a une complexité O(E+V) attendue (linéaire), 
                tandis que Kruskal a O(E log E). Pour les grands graphes, KKT devrait être plus rapide.</p>
            <p><strong>Nature:</strong> Kruskal est déterministe (résultat toujours identique), 
                KKT est probabiliste (peut varier légèrement entre les exécutions).</p>
        `;

        // Faire défiler vers le panneau de comparaison
        document.getElementById('comparison-panel').scrollIntoView({ 
            behavior: 'smooth', 
            block: 'start' 
        });
    }

    hide() {
        document.getElementById('comparison-panel').classList.add('hidden');
    }
}
