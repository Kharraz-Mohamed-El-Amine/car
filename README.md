# 🚗 Elite Car Tanger - Système de Gestion de Location

**Elite Car Tanger** est une application web moderne (Backend Laravel 11 / Frontend React Vite) conçue pour gérer une flotte automobile, les réservations et générer des contrats PDF.

Le système propose une séparation stricte des rôles pour une gestion sécurisée :
- **Admin** : Accès complet (statistiques, gestion des utilisateurs, configuration agence).
- **Staff** : Accès opérationnel (véhicules, clients, contrats).

---

## 🛠️ Installation du Backend (Laravel)

Le dossier `backend` contient l'API et la logique métier.

1. **Installer les dépendances PHP :**
   ```bash
   cd backend
   composer install
   ```

2. **Configurer l'environnement :**
   - Copiez le fichier d'exemple : `cp .env.example .env`
   - **Important :** Configurez votre base de données dans le `.env`.
   - **Crucial :** Ajoutez la variable suivante pour autoriser les requêtes du frontend :
     ```env
     FRONTEND_URL=http://localhost:8080
     ```

3. **Générer la clé d'application :**
   ```bash
   php artisan key:generate
   ```

4. **Migrer et alimenter la base de données :**
   - Cette commande crée les tables et lance le `UserSeeder` pour générer les comptes par défaut.
   ```bash
   php artisan migrate --seed
   ```

5. **Lien symbolique de stockage (CRUCIAL) :**
   - Indispensable pour que les images des véhicules s'affichent correctement.
   ```bash
   php artisan storage:link
   ```

6. **Lancer le serveur :**
   ```bash
   php artisan serve
   ```
   Le serveur tourne par défaut sur : **http://localhost:8000**

---

## 💻 Installation du Frontend (React)

Le dossier `frontend` contient l'interface utilisateur.

1. **Accéder au dossier et installer les dépendances :**
   ```bash
   cd frontend
   npm install
   ```

2. **Lancer l'application en mode développement :**
   ```bash
   npm run dev
   ```
   L'application sera disponible sur : **http://localhost:8080**

---

## 🔑 Identifiants de Test (Comptes par défaut)

Voici les identifiants générés par le seed :

| Rôle | Email | Mot de passe |
| :--- | :--- | :--- |
| **Administrateur** | `admin@admin.com` | `password` |
| **Staff** | `staff@staff.com` | `password` |

---

## 📄 Licence
Ce projet est sous licence propriétaire. Tous droits réservés à Elite Car Tanger.

---
Développé avec ❤️ pour **Elite Car Tanger**.
