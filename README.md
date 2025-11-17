# Visualisation MST - Karger-Klein-Tarjan vs Kruskal

## 📋 Description

Ce projet est une visualisation interactive complète des algorithmes d'Arbre Couvrant de Poids Minimal (MST - Minimum Spanning Tree). Il permet de comparer deux algorithmes :

- **Kruskal** : Algorithme déterministe classique avec complexité O(E log E)
- **Karger-Klein-Tarjan (KKT)** : Algorithme probabiliste en temps linéaire O(E + V) attendu

## 🗂️ Structure des fichiers

```
projet-mst/
│
├── index.html          # Page HTML principale
├── style.css           # Styles CSS (design épuré)
├── graph.js            # Gestion du graphe et structures de données
├── kruskal.js          # Implémentation de l'algorithme de Kruskal
├── kkt.js              # Implémentation de Karger-Klein-Tarjan
├── visualizer.js       # Gestion de la visualisation et animations
├── main.js             # Gestion des événements et initialisation
├── Guide_MST_Algorithms.pdf  # Guide détaillé des algorithmes
└── README.md           # Ce fichier
```

## 🚀 Installation et utilisation

### Méthode 1 : Ouvrir directement (Recommandé)

1. Téléchargez tous les fichiers dans un même dossier
2. Ouvrez le fichier `index.html` dans votre navigateur web
3. Aucun serveur n'est nécessaire - tout fonctionne en local !

### Méthode 2 : Avec un serveur local

Si vous préférez utiliser un serveur local :

```bash
# Python 3
python -m http.server 8000

# Python 2
python -m SimpleHTTPServer 8000

# Node.js (avec http-server)
npx http-server
```

Puis ouvrez `http://localhost:8000` dans votre navigateur.

## 🎮 Guide d'utilisation

### 1. Sélection d'algorithme

- **Kruskal** : Visualiser l'algorithme déterministe
- **Karger-Klein-Tarjan** : Visualiser l'algorithme probabiliste  
- **Comparer les deux** : Exécuter et comparer côte à côte

### 2. Configuration du graphe

- **Nombre de sommets** : Ajustez entre 4 et 12 sommets
- **Densité des arêtes** : Contrôlez le nombre d'arêtes (30% à 90%)
- **Générer nouveau graphe** : Créez un graphe aléatoire
- **Réinitialiser** : Revenez à l'état initial

### 3. Navigation dans les étapes

- **Démarrer** : Lance l'exécution de l'algorithme sélectionné
- **← Précédent** : Revient à l'étape précédente
- **Suivant →** : Avance à l'étape suivante
- **Auto Play** : Lance la lecture automatique
- **Vitesse** : Ajustez la vitesse d'animation

### 4. Informations visualisées

#### Panneau d'information

- **Étape actuelle** : Numéro et description détaillée de l'étape
- **Statistiques** : Poids MST, nombre d'arêtes, temps d'exécution, complexité
- **Structures de données** : État de Union-Find en temps réel

#### Code couleur du graphe

- **Noir (#2c3e50)** : Arête non traitée
- **Bleu (#3498db)** : Arête en cours d'examen
- **Vert (#27ae60)** : Arête dans le MST
- **Gris (#95a5a6)** : Arête rejetée
- **Rouge (#e74c3c)** : Arête créant un cycle

## 📚 Fonctionnalités principales

### Visualisation étape par étape

Chaque étape de l'algorithme est visualisée avec :
- Mise en surbrillance des arêtes traitées
- Description textuelle de l'action effectuée
- État des structures de données (Union-Find)
- Statistiques en temps réel

### Mode comparaison

Le mode comparaison exécute les deux algorithmes simultanément et affiche :
- Les deux MST côte à côte
- Statistiques comparatives
- Analyse des différences de performance
- Temps d'exécution et nombre d'étapes

### Structures de données visibles

Le visualiseur montre en temps réel :
- L'état de la structure Union-Find (parent et rang)
- Les ensembles disjoints formés
- La liste des arêtes triées
- Les arêtes du MST en construction

## 🧮 Algorithmes implémentés

### Algorithme de Kruskal

**Principe** : Algorithme glouton qui trie les arêtes et les ajoute par ordre croissant de poids

**Complexité** : O(E log E)

**Étapes** :
1. Trier toutes les arêtes par poids croissant
2. Initialiser Union-Find
3. Pour chaque arête (u, v) :
   - Si u et v sont dans des ensembles différents : ajouter l'arête
   - Sinon : rejeter l'arête (créerait un cycle)

### Algorithme Karger-Klein-Tarjan

**Principe** : Algorithme probabiliste utilisant échantillonnage et filtrage

**Complexité** : O(E + V) en temps attendu (linéaire !)

**Phases** :
1. **Échantillonnage** : Sélectionner aléatoirement ~50% des arêtes
2. **Filtrage** : Calculer MST sur l'échantillon et filtrer les arêtes lourdes
3. **Vérification** : Traiter les arêtes restantes

## 📖 Guide PDF

Le fichier `Guide_MST_Algorithms.pdf` contient :

- Introduction aux MST et leurs applications
- Explication détaillée de Kruskal avec pseudocode
- Explication détaillée de KKT avec les 3 phases
- Analyse de complexité comparative
- Structure Union-Find et optimisations
- Exemples pratiques et cas d'usage
- Guide d'utilisation du visualiseur

## 🎯 Cas d'usage pédagogiques

### Pour les étudiants

- Comprendre visuellement les algorithmes MST
- Observer la différence entre approche déterministe et probabiliste
- Voir l'impact de la structure Union-Find
- Comparer les complexités théoriques et pratiques

### Pour les enseignants

- Support visuel pour cours d'algorithmique
- Démonstration interactive en classe
- Exemples configurables à volonté
- Comparaison claire des performances

## 🔧 Personnalisation

### Modifier les couleurs

Éditez `style.css` pour changer le thème :

```css
.colors {
    vertex: '#3498db';      /* Couleur des sommets */
    edgeMST: '#27ae60';     /* Arêtes du MST */
    edgeExamining: '#3498db'; /* Arête en examen */
    /* ... */
}
```

### Ajuster les paramètres

Dans `main.js`, vous pouvez modifier :
- Plage de sommets (actuellement 4-12)
- Densité d'arêtes (30-90%)
- Vitesse d'animation par défaut

### Ajouter d'autres algorithmes

Le code est modulaire. Pour ajouter un algorithme :
1. Créez un nouveau fichier (ex: `prim.js`)
2. Implémentez la classe avec la méthode `execute()`
3. Ajoutez le bouton dans `index.html`
4. Connectez-le dans `main.js`

## 🌟 Points forts du projet

✅ **Code séparé** : HTML, CSS, JS dans des fichiers distincts
✅ **Design épuré** : Palette de couleurs limitée et professionnelle
✅ **Visualisation complète** : Chaque étape est visible
✅ **Mode comparaison** : Compare objectivement les deux algorithmes
✅ **Documentation** : Guide PDF détaillé de 15+ pages
✅ **Responsive** : S'adapte à différentes tailles d'écran
✅ **Performance** : Animations fluides et code optimisé

## 📊 Complexité des algorithmes

| Algorithme | Complexité | Nature | Meilleur cas |
|------------|-----------|---------|--------------|
| Kruskal | O(E log E) | Déterministe | Tous les graphes |
| KKT | O(E + V) attendu | Probabiliste | Grands graphes |

## 🐛 Dépannage

### Le graphe ne s'affiche pas

- Vérifiez que tous les fichiers JS sont dans le même dossier
- Ouvrez la console du navigateur (F12) pour voir les erreurs
- Vérifiez que JavaScript est activé

### Les animations sont trop rapides/lentes

- Utilisez le curseur "Vitesse" pour ajuster
- Ou modifiez la valeur par défaut dans `visualizer.js`

### Le mode comparaison ne fonctionne pas

- Assurez-vous d'avoir généré un graphe d'abord
- Cliquez sur "Réinitialiser" puis réessayez

## 📝 Licence et utilisation

Ce projet est à but éducatif. Vous êtes libre de :
- Utiliser le code pour apprendre
- Modifier et personnaliser
- Partager avec d'autres étudiants
- L'utiliser dans des présentations pédagogiques

## 👨‍💻 Améliorations futures possibles

- [ ] Ajouter l'algorithme de Prim
- [ ] Implémenter l'algorithme de Borůvka
- [ ] Ajouter des graphes prédéfinis (exemples classiques)
- [ ] Export des résultats en image/vidéo
- [ ] Mode "challenge" pour tester les connaissances
- [ ] Statistiques cumulées sur plusieurs exécutions
- [ ] Support des graphes orientés
- [ ] Animation du filtrage KKT plus détaillée

## 📧 Support

Pour toute question sur l'utilisation ou le code, consultez :
1. Le guide PDF inclus
2. Les commentaires dans le code source
3. La documentation en ligne des algorithmes

---

**Bon apprentissage avec les algorithmes MST !** 🌳📊
