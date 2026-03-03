# Elite Car Tanger - Système de Gestion de Location

Elite Car Tanger est une application web moderne conçue pour simplifier la gestion d'une agence de location de voitures. Le système permet de gérer la flotte de véhicules, les réservations clients, la génération automatique de contrats PDF multilingues et le suivi des paiements.

## 🚀 Fonctionnalités Principales

- **Gestion de la Flotte** : Ajoutez, modifiez et suivez l'état de vos véhicules.
- **Réservations & Clients** : Système complet de prise de commande.
- **Contrats PDF Automatisés** : Génération de contrats en Français, Anglais et Arabe avec support complet des caractères arabes (via mPdf).
- **Gestion des Paiements** : Suivi des montants payés, restants, et génération de reçus professionnels.
- **Paramètres Personnalisables** : Configuration du logo, des couleurs de l'agence et des termes du contrat.
- **Tableau de Bord Admin** : Statistiques en temps réel sur l'activité de l'agence.

## 🛠️ Prérequis

- **PHP** 8.2+
- **Node.js** 18+
- **MySQL** ou **MariaDB**
- **Composer**
- **NPM** or **Yarn**

## 📥 Installation

### 1. Cloner le projet
```bash
git clone https://github.com/votre-utilisateur/elite-car-tanger.git
cd elite-car-tanger
```

### 2. Configuration du Backend (Laravel)
```bash
cd backend
composer install
cp .env.example .env
# Configurez votre base de données dans le fichier .env
php artisan key:generate
php artisan migrate --seed
php artisan storage:link
```

### 3. Configuration du Frontend (React + Vite)
```bash
cd ../frontend
npm install
```

## 🏃 Lancement

### Backend
```bash
cd backend
php artisan serve
```
Le serveur sera disponible sur [http://127.0.0.1:8000](http://127.0.0.1:8000).

### Frontend
```bash
cd frontend
npm run dev
```
L'application sera disponible sur [http://localhost:5173](http://localhost:5173).

## 📄 Licence
Ce projet est sous licence propriétaire. Tous droits réservés à Elite Car Tanger.

---
Développé avec ❤️ pour Elite Car Tanger.
