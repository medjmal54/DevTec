export const currentYear = 2026

export const levels = [
  { id: 1, name: 'Licence 3' },
  { id: 2, name: 'Mastère' },
  { id: 3, name: 'Ingénieur' },
]

export const skills = [
  { id: 1, name: 'Android / iOS' },
  { id: 2, name: 'UI/UX' },
  { id: 3, name: 'REST API' },
  { id: 4, name: 'Python' },
  { id: 5, name: 'Oracle' },
  { id: 6, name: 'React' },
  { id: 7, name: 'Docker' },
]

export const projects = [
  {
    id: 1,
    title: "Développement d'une application mobile",
    mentor: 'Ahmed',
    period: 'Juin – Septembre 2026',
    duration: '3 mois',
    levelIds: [1, 3],
    skillIds: [1, 2, 3],
    description:
      'Créer une application mobile conviviale pour les équipes de DevTec, avec une navigation fluide et des notifications en temps réel.',
    objectives: [
      'Concevoir une interface intuitive et optimisée pour Android et iOS',
      'Sécuriser la connexion des utilisateurs',
      'Intégrer les notifications et tester les performances',
    ],
    tasks: [
      'Maquettes UI/UX et validation avec les parties prenantes',
      'Développement des écrans et des transitions',
      'Mise en place de l’API et des notifications',
      'Tests unitaires et préparation au déploiement',
    ],
  },
  {
    id: 2,
    title: 'Refonte du portail de gestion RH',
    mentor: 'Sarah',
    period: 'Janvier – Avril 2026',
    duration: '4 mois',
    levelIds: [2, 3],
    skillIds: [4, 5],
    description:
      'Moderniser le portail interne afin de centraliser les informations du personnel et de simplifier le suivi des dossiers RH.',
    objectives: [
      'Centraliser les données RH dans une interface unique',
      'Automatiser la recherche et les états des dossiers',
      'Respecter les règles de confidentialité de l’entreprise',
    ],
    tasks: [
      'Analyse des besoins des équipes RH',
      'Modélisation et requêtage de la base Oracle',
      'Développement des scripts Python de traitement',
      'Recette et documentation utilisateur',
    ],
  },
  {
    id: 3,
    title: 'Pipeline d’analyse des données de stage',
    mentor: 'Karim',
    period: 'Juin – Octobre 2026',
    duration: '5 mois',
    levelIds: [3],
    skillIds: [4, 7],
    description:
      'Construire un pipeline reproductible pour analyser les candidatures et aider le service RH à classer les profils.',
    objectives: [
      'Ingérer les candidatures depuis plusieurs sources',
      'Produire des indicateurs sur les compétences demandées',
      'Automatiser un score de correspondance avec les projets',
    ],
    tasks: [
      'Collecte et nettoyage des données',
      'Écriture des transformations Python',
      'Conteneurisation avec Docker',
      'Tableau de bord et tests de bout en bout',
    ],
  },
  {
    id: 4,
    title: 'Refonte du site vitrine client',
    mentor: 'Lina',
    period: 'Janvier – Mars 2026',
    duration: '3 mois',
    levelIds: [1, 2],
    skillIds: [6, 3],
    description:
      'Repenser le site public de DevTec pour présenter les projets, les experts et les réalisations de l’entreprise.',
    objectives: [
      'Créer une interface responsive et accessible',
      'Afficher les contenus via une API REST',
      'Améliorer les temps de chargement et le référencement',
    ],
    tasks: [
      'Intégration des maquettes en React',
      'Connexion aux endpoints REST',
      'Optimisation des performances',
      'Tests d’accessibilité et mise en ligne',
    ],
  },
]
