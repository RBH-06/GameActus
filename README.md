# 🎮 GAMEACTUS - Plateforme Web d'Actualités Gaming

> **Statut : En cours de développement (Work in Progress)**
> 
> *Projet personnel développé dans le cadre de ma 3ème année de Licence (L3) pour approfondir mes compétences en développement web Full-Stack et architecture React.*

GAMEACTUS est une plateforme moderne dédiée aux jeux vidéo (actualités, fiches de jeux, recherche). L'objectif de ce projet est de concevoir une interface utilisateur riche, fluide et responsive, tout en gérant l'intégration d'une API REST personnalisée.

---

## Fonctionnalités Principales (Déjà implémentées)

* **Thème Dynamique :** Gestion avancée du mode sombre (Dark Mode) et mode clair (Light Mode) via Material UI et le contexte React.
* **Recherche en Temps Réel :** Barre de recherche intelligente avec autocomplétion style "JV.com".
    * Mise en place d'un système de *debounce* (300ms) pour optimiser les appels API.
    * Menu déroulant personnalisé affichant les miniatures, les titres et les plateformes des jeux.
* **Design Responsive :** Interface fluide s'adaptant aux ordinateurs, tablettes et mobiles avec un menu burger (`Drawer`) interactif.
* **Navigation Optimisée :** Utilisation du routing Next.js pour une navigation rapide et sans rechargement.

---

## Stack Technique

### Frontend
* **Framework :** Next.js / React
* **Langage :** TypeScript (Typage strict pour une meilleure robustesse)
* **UI / Styling :** Material UI (MUI v5)
* **Icônes :** MUI Icons

### Backend / API (En local)
* **Environnement :** Node.js
* **Architecture :** API REST pour la recherche et la récupération des fiches de jeux.

---

## Aperçu du Projet

*(Ajoutez ici des captures d'écran de votre projet pour montrer le résultat sans avoir à cloner le code)*

### Mode Sombre & Mode Clair
![Aperçu du thème sombre](lien-vers-ton-image-dark-mode.png)
![Aperçu du thème clair](lien-vers-ton-image-light-mode.png)

### Autocomplétion de la Barre de Recherche
![Aperçu de la recherche](lien-vers-ton-image-recherche.png)

---

## <img width="920" height="435" alt="Capture d&#39;écran 2026-06-21 144120" src="https://github.com/user-attachments/assets/cde3cf09-9eef-4c3f-8b2b-2489ac1c7d76" />
<img width="930" height="440" alt="Capture d&#39;écran 2026-06-21 144043" src="https://github.com/user-attachments/assets/79e2cbdf-be8d-45e6-8725-700d86fabc50" />
<img width="865" height="441" alt="Capture d&#39;écran 2026-06-21 143839" src="https://github.com/user-attachments/assets/6b5a174e-1f94-474f-9145-4209208cebe8" />
Roadmap (Feuille de route)

Voici les prochaines étapes prévues pour ce projet :

- [x] Initialisation de l'application Next.js & TypeScript
- [x] Configuration globale du thème Material UI (Dark/Light)
- [x] Création de la Navbar responsive et du menu burger
- [x] Implémentation de la barre de recherche avec *debounce* et intégration API
- [x] Mise à disposition d'un descriptif complet au moment de la recherche du jeu (Fiche descriptive d'un jeu spécifique)
- [ ] Création de la page d'accueil avec affichage des jeux tendances
- [ ] Implémentation du système d'authentification (Page Connexion)
- [ ] Implémentation d'un système de recommandation en fonction des jeux recherchés par l'utilisateur
- [ ] Déploiement en ligne (Vercel)

---

## Installation & Exécution en Local

Si vous souhaitez faire tourner ce projet sur votre machine locale :

**1. Cloner le dépôt :**
```bash
git clone [https://github.com/ton-nom-utilisateur/gameactus.git](https://github.com/ton-nom-utilisateur/gameactus.git)
cd gameactus
