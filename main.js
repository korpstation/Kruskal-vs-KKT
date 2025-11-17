// main.js - Gestion des événements et initialisation

let visualizer;
let comparator;
let currentGraph;

document.addEventListener('DOMContentLoaded', () => {
    // Initialiser le visualiseur
    visualizer = new Visualizer();
    comparator = new AlgorithmComparator();

    // Générer un graphe initial
    generateGraph();

    // Événements pour les boutons d'algorithme
    document.getElementById('btn-kruskal').addEventListener('click', () => {
        selectAlgorithm('kruskal');
    });

    document.getElementById('btn-kkt').addEventListener('click', () => {
        selectAlgorithm('kkt');
    });

    document.getElementById('btn-compare').addEventListener('click', () => {
        compareAlgorithms();
    });

    // Événements pour les contrôles
    document.getElementById('num-vertices').addEventListener('input', (e) => {
        document.getElementById('vertex-count').textContent = e.target.value;
    });

    document.getElementById('edge-density').addEventListener('input', (e) => {
        document.getElementById('density-value').textContent = e.target.value + '%';
    });

    document.getElementById('btn-generate').addEventListener('click', () => {
        generateGraph();
    });

    document.getElementById('btn-reset').addEventListener('click', () => {
        visualizer.reset();
        comparator.hide();
    });

    // Événements pour la navigation
    document.getElementById('btn-start').addEventListener('click', () => {
        visualizer.start();
    });

    document.getElementById('btn-prev').addEventListener('click', () => {
        visualizer.previousStep();
    });

    document.getElementById('btn-next').addEventListener('click', () => {
        visualizer.nextStep();
    });

    document.getElementById('btn-auto').addEventListener('click', () => {
        visualizer.play();
    });

    document.getElementById('animation-speed').addEventListener('input', (e) => {
        visualizer.setAnimationSpeed(2300 - parseInt(e.target.value));
    });

    // Gestion du redimensionnement
    window.addEventListener('resize', () => {
        visualizer.setupCanvas();
        visualizer.render();
        comparator.setupCanvases();
    });
});

function selectAlgorithm(algorithm) {
    // Mettre à jour l'interface
    document.querySelectorAll('.algo-btn').forEach(btn => {
        btn.classList.remove('active');
    });

    if (algorithm === 'kruskal') {
        document.getElementById('btn-kruskal').classList.add('active');
    } else if (algorithm === 'kkt') {
        document.getElementById('btn-kkt').classList.add('active');
    }

    // Changer l'algorithme
    visualizer.setAlgorithm(algorithm);
    
    // Cacher le panneau de comparaison
    comparator.hide();
}

function compareAlgorithms() {
    if (!currentGraph) {
        alert('Veuillez générer un graphe d\'abord!');
        return;
    }

    // Marquer le bouton comme actif
    document.querySelectorAll('.algo-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    document.getElementById('btn-compare').classList.add('active');

    // Arrêter toute animation en cours
    visualizer.stop();

    // Lancer la comparaison
    comparator.compare(currentGraph);
}

function generateGraph() {
    const numVertices = parseInt(document.getElementById('num-vertices').value);
    const edgeDensity = parseInt(document.getElementById('edge-density').value);

    // Générer un nouveau graphe
    currentGraph = GraphGenerator.generateRandomGraph(numVertices, edgeDensity);
    
    // Mettre à jour le visualiseur
    visualizer.setGraph(currentGraph);
    
    // Cacher le panneau de comparaison
    comparator.hide();

    // Afficher des informations sur le graphe
    console.log('Graphe généré:', {
        sommets: currentGraph.getVertices().length,
        arêtes: currentGraph.getEdges().length
    });
}
