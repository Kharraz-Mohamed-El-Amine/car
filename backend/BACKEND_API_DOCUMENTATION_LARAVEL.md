# Car Rental System - Backend API Documentation (Laravel 12)
**Version adaptée pour le frontend React/TypeScript avec Laravel Sanctum**

Ce document définit les modèles de base de données, les endpoints API et les règles métier pour le système de location de voiture.

---

## Table des Matières
1. [Architecture Technique](#architecture-technique)
2. [Modèles de Base de Données](#modèles-de-base-de-données)
3. [Relations entre Entités](#relations-entre-entités)
4. [Endpoints API REST](#endpoints-api-rest)
5. [Règles Métier](#règles-métier)
6. [Workflows de Statuts](#workflows-de-statuts)
7. [Format des Réponses](#format-des-réponses)

---

## Architecture Technique

### Stack Backend
- **Framework** : Laravel 12.x
- **Base de données** : MySQL 8+
- **Authentification** : Laravel Sanctum (SPA Authentication)
- **Base URL** : `http://127.0.0.1:8000/api`

### Stack Frontend
- **Framework** : React 18.3 + TypeScript 5.8
- **State** : TanStack Query + Zustand
- **Build** : Vite 5.4
- **UI** : TailwindCSS + shadcn/ui

### Convention de Nommage
- **Backend (Laravel)** : `snake_case` (ex: `price_per_day`)
- **Frontend (React)** : `camelCase` (ex: `pricePerDay`)
- **Migration automatique** dans le service API frontend

### Authentification
- **Type** : Bearer Token (Laravel Sanctum)
- **Stockage** : `localStorage` (clé : `token`)
- **Header** : `Authorization: Bearer {token}`
- **Protection** : Middleware `auth:sanctum` sur les routes admin

---

## Modèles de Base de Données

### 1. users (Authentification)
```php
Schema::create('users', function (Blueprint $table) {
    $table->id();
    $table->string('name');
    $table->string('email')->unique();
    $table->timestamp('email_verified_at')->nullable();
    $table->string('password');
    $table->enum('role', ['admin', 'staff'])->default('staff');
    $table->rememberToken();
    $table->timestamps();
});
```

**Interface TypeScript (Frontend)** :
```typescript
interface User {
  id: number;
  name: string;
  email: string;
  role: 'admin' | 'staff';
}
```

---

### 2. cars (Voitures)
```php
Schema::create('cars', function (Blueprint $table) {
    $table->id();
    $table->string('name');                           // Ex: "Dacia Duster"
    $table->string('brand');                          // Ex: "Dacia"
    $table->string('model');                          // Ex: "Duster"
    $table->integer('year');                          // Ex: 2024
    $table->decimal('price_per_day', 10, 2);         // Prix/jour MAD
    $table->enum('transmission', ['automatic', 'manual']);
    $table->enum('fuel_type', ['petrol', 'diesel', 'hybrid', 'electric']);
    $table->integer('seats');
    $table->integer('doors');
    $table->integer('luggage');
    $table->boolean('has_ac')->default(true);
    $table->boolean('available')->default(true);     // Calculé via réservations
    $table->string('image')->nullable();              // Image principale
    $table->json('images')->nullable();               // ["url1", "url2"]
    $table->json('features')->nullable();             // ["GPS", "Bluetooth"]
    $table->string('license_plate')->unique();
    $table->string('vin')->unique();
    $table->integer('mileage')->default(0);
    $table->timestamps();
});
```

**Champs requis (validation)** :
- `name`, `brand`, `model`, `year`
- `price_per_day`, `transmission`, `fuel_type`
- `seats`, `doors`, `luggage`
- `license_plate`, `vin`

---

### 3. reservations (Réservations)
```php
Schema::create('reservations', function (Blueprint $table) {
    $table->id();
    $table->foreignId('car_id')->constrained()->onDelete('cascade');
    $table->string('customer_name');
    $table->string('customer_email');
    $table->string('customer_phone');
    $table->string('customer_id_number');             // CIN/Passeport
    $table->date('pickup_date');
    $table->date('return_date');
    $table->date('actual_return_date')->nullable();
    $table->string('pickup_location');
    $table->string('return_location');
    $table->decimal('total_price', 10, 2);           // Calculé automatiquement
    $table->enum('status', [
        'pending', 'confirmed', 'refused', 'active', 'completed', 'cancelled'
    ])->default('pending');
    $table->text('notes')->nullable();
    $table->timestamps();
});
```

**Logique de calcul** :
```php
$days = Carbon::parse($returnDate)->diffInDays($pickupDate);
$totalPrice = $days * $car->price_per_day;
```

---

### 4. payments (Paiements)
```php
Schema::create('payments', function (Blueprint $table) {
    $table->id();
    $table->foreignId('reservation_id')->constrained()->onDelete('cascade');
    $table->decimal('amount', 10, 2);
    $table->enum('method', ['cash', 'card', 'transfer']);
    $table->enum('status', ['pending', 'paid', 'refunded', 'partial'])->default('pending');
    $table->timestamp('paid_at')->nullable();
    $table->string('reference')->nullable();
    $table->text('notes')->nullable();
    $table->timestamps();
});
```

---

### 5. documents (Documents)
```php
Schema::create('documents', function (Blueprint $table) {
    $table->id();
    $table->foreignId('car_id')->nullable()->constrained()->onDelete('cascade');
    $table->foreignId('reservation_id')->nullable()->constrained()->onDelete('cascade');
    $table->enum('type', [
        'insurance', 'registration', 'inspection', 'contract', 'invoice', 'other'
    ]);
    $table->string('name');
    $table->string('file_url');
    $table->date('expiry_date')->nullable();
    $table->enum('status', ['valid', 'expiring', 'expired'])->default('valid');
    $table->text('notes')->nullable();
    $table->timestamps();
});
```

**Logique de statut** :
```php
// Dans le modèle ou un observer
if ($expiryDate && $expiryDate->diffInDays(now()) <= 30) {
    $status = 'expiring';
} elseif ($expiryDate && $expiryDate->isPast()) {
    $status = 'expired';
}
```

---

### 6. maintenance_records (Entretien)
```php
Schema::create('maintenance_records', function (Blueprint $table) {
    $table->id();
    $table->foreignId('car_id')->constrained()->onDelete('cascade');
    $table->enum('type', [
        'oil_change', 'tire_rotation', 'brake_service', 
        'general_service', 'repair', 'inspection', 'other'
    ]);
    $table->text('description');
    $table->decimal('cost', 10, 2);
    $table->integer('mileage_at_service')->nullable();
    $table->date('scheduled_date');
    $table->date('completed_date')->nullable();
    $table->enum('status', [
        'scheduled', 'in_progress', 'completed', 'cancelled'
    ])->default('scheduled');
    $table->string('vendor')->nullable();
    $table->text('notes')->nullable();
    $table->timestamps();
});
```

---

### 7. contracts (Contrats)
```php
Schema::create('contracts', function (Blueprint $table) {
    $table->id();
    $table->foreignId('reservation_id')->constrained()->onDelete('cascade');
    $table->string('contract_number')->unique();      // CTR-2024-0001
    $table->enum('language', ['en', 'fr', 'ar'])->default('fr');
    $table->enum('status', ['draft', 'signed'])->default('draft');
    $table->date('start_date')->nullable();
    $table->date('end_date')->nullable();
    $table->decimal('total_price', 10, 2)->nullable();
    $table->text('notes')->nullable();
    $table->string('pdf_url')->nullable();
    $table->timestamp('signed_at')->nullable();
    $table->string('signature_url')->nullable();
    $table->text('terms')->nullable();
    $table->timestamps();
});
```

**Génération du numéro** :
```php
$year = date('Y');
$lastContract = Contract::whereYear('created_at', $year)->latest()->first();
$number = $lastContract ? (int) substr($lastContract->contract_number, -4) + 1 : 1;
$contractNumber = sprintf('CTR-%s-%04d', $year, $number);
```

---

### 8. site_settings (Paramètres)
```php
Schema::create('site_settings', function (Blueprint $table) {
    $table->uuid('id')->primary();
    $table->string('logo')->nullable();
    $table->string('company_name');
    $table->string('legal_name')->nullable();
    $table->string('tax_id')->nullable();
    $table->string('primary_color')->default('#3B82F6');
    $table->string('secondary_color')->default('#10B981');
    $table->string('phone')->nullable();
    $table->string('whatsapp')->nullable();
    $table->string('email')->nullable();
    $table->string('address')->nullable();
    $table->string('city')->nullable();
    $table->string('country')->nullable();
    $table->string('map_url')->nullable();
    $table->string('facebook')->nullable();
    $table->string('instagram')->nullable();
    $table->string('twitter')->nullable();
    $table->string('working_hours')->nullable();
    $table->string('default_language')->default('fr');
    $table->string('currency')->default('MAD');
    $table->json('contract_terms')->nullable();       // {en: "", fr: "", ar: ""}
    $table->timestamps();
});
```

**Note** : Singleton (une seule ligne dans la table)

---

## Relations entre Entités

```
┌──────────┐     ┌──────────────┐     ┌───────────┐
│   Car    │────<│ Reservation  │>────│  Payment  │
└──────────┘     └──────────────┘     └───────────┘
     │                   │
     │                   │
     ▼                   ▼
┌──────────┐     ┌──────────────┐
│ Document │     │   Contract   │
└──────────┘     └──────────────┘
     │
     ▼
┌─────────────────┐
│ MaintenanceRec  │
└─────────────────┘
```

**Relations Eloquent** :
- `Car` → `hasMany(Reservation, Document, MaintenanceRecord)`
- `Reservation` → `belongsTo(Car)` + `hasMany(Payment)` + `hasOne(Contract)`
- `Payment` → `belongsTo(Reservation)`
- `Contract` → `belongsTo(Reservation)`
- `Document` → `belongsTo(Car)` ou `belongsTo(Reservation)`

---

## Endpoints API REST

### 🔐 Authentification

| Méthode | Endpoint | Body | Réponse | Protection |
|---------|----------|------|---------|------------|
| `POST` | `/api/login` | `{email, password}` | `{success, data: {user, token}, message}` | Public |
| `POST` | `/api/logout` | — | `{success, message}` | Auth |
| `GET` | `/api/user` | — | `{success, data: {id, name, email, role}}` | Auth |

**Exemple de réponse login** :
```json
{
  "success": true,
  "data": {
    "user": {
      "id": 1,
      "name": "Admin User",
      "email": "admin@carrental.com",
      "role": "admin"
    },
    "token": "1|abcd1234..."
  },
  "message": "Login successful"
}
```

---

### 🚗 Cars (Voitures)

| Méthode | Endpoint | Protection | Description |
|---------|----------|------------|-------------|
| `GET` | `/api/cars` | Public | Liste toutes les voitures |
| `GET` | `/api/cars/{id}` | Public | Détails d'une voiture |
| `POST` | `/api/cars` | Auth | Créer une voiture |
| `PUT` | `/api/cars/{id}` | Auth | Modifier une voiture |
| `DELETE` | `/api/cars/{id}` | Auth | Supprimer une voiture |
| `POST` | `/api/cars/{id}/images` | Auth | Upload images |

**Query Params pour GET /api/cars** :
```typescript
{
  available?: boolean;           // true pour voitures disponibles
  transmission?: string;         // 'automatic' ou 'manual'
  fuelType?: string;            // 'petrol', 'diesel', etc.
  minPrice?: number;
  maxPrice?: number;
  search?: string;              // Recherche dans name/brand
  page?: number;
  limit?: number;
}
```

**Request Body pour POST /api/cars** (FormData) :
```typescript
{
  name: string;                 // Requis
  brand: string;                // Requis
  model: string;                // Requis
  year: number;                 // Requis
  price_per_day: number;        // Requis
  transmission: string;         // Requis: 'automatic' | 'manual'
  fuel_type: string;            // Requis: 'petrol' | 'diesel' | 'hybrid' | 'electric'
  seats: number;                // Requis
  doors: number;                // Requis
  luggage: number;              // Requis
  license_plate: string;        // Requis
  vin: string;                  // Requis
  has_ac?: boolean;             // Optionnel (défaut: true)
  mileage?: number;             // Optionnel (défaut: 0)
  features?: string;            // JSON: ["GPS", "Bluetooth"]
  image?: File;                 // Optionnel
  images?: File[];              // Optionnel
}
```

**Réponse** :
```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "Dacia Duster",
    "brand": "Dacia",
    "model": "Duster",
    "year": 2024,
    "price_per_day": 350,
    "transmission": "manual",
    "fuel_type": "diesel",
    "seats": 5,
    "doors": 5,
    "luggage": 3,
    "has_ac": true,
    "available": true,
    "image": "http://127.0.0.1:8000/storage/cars/image.jpg",
    "images": ["url1", "url2"],
    "features": ["GPS", "Bluetooth"],
    "license_plate": "123456-A-01",
    "vin": "VF1ABCD123456",
    "mileage": 15000,
    "created_at": "2024-02-15T10:30:00.000000Z",
    "updated_at": "2024-02-15T10:30:00.000000Z"
  }
}
```

---

### 📅 Reservations

| Méthode | Endpoint | Protection | Description |
|---------|----------|------------|-------------|
| `GET` | `/api/reservations` | Auth | Liste toutes |
| `GET` | `/api/reservations/{id}` | Auth | Détails (avec car) |
| `POST` | `/api/reservations` | Public | Créer réservation |
| `PUT` | `/api/reservations/{id}` | Auth | Modifier |
| `PATCH` | `/api/reservations/{id}/status` | Auth | Changer statut |
| `DELETE` | `/api/reservations/{id}` | Auth | Supprimer |

**Request Body pour POST /api/reservations** :
```json
{
  "car_id": 1,
  "customer_name": "John Doe",
  "customer_email": "john@example.com",
  "customer_phone": "+212 6 00 00 00 00",
  "customer_id_number": "AB123456",
  "pickup_date": "2024-03-01",
  "return_date": "2024-03-05",
  "pickup_location": "Tangier Airport",
  "return_location": "Tangier Airport"
}
```

**Réponse** (avec car eager loaded) :
```json
{
  "success": true,
  "data": {
    "id": 1,
    "car_id": 1,
    "car": {
      "id": 1,
      "name": "Dacia Duster",
      "brand": "Dacia",
      "price_per_day": 350,
      "image": "..."
    },
    "customer_name": "John Doe",
    "customer_email": "john@example.com",
    "customer_phone": "+212 6 00 00 00 00",
    "customer_id_number": "AB123456",
    "pickup_date": "2024-03-01",
    "return_date": "2024-03-05",
    "actual_return_date": null,
    "pickup_location": "Tangier Airport",
    "return_location": "Tangier Airport",
    "total_price": 1400,
    "status": "pending",
    "notes": null,
    "created_at": "...",
    "updated_at": "..."
  }
}
```

**PATCH /api/reservations/{id}/status** :
```json
{
  "status": "confirmed"  // ou 'refused', 'active', 'completed', 'cancelled'
}
```

---

### 💰 Payments

| Méthode | Endpoint | Protection | Description |
|---------|----------|------------|-------------|
| `GET` | `/api/payments` | Auth | Liste tous |
| `GET` | `/api/payments/{id}` | Auth | Détails |
| `POST` | `/api/payments` | Auth | Créer paiement |
| `PUT` | `/api/payments/{id}` | Auth | Modifier |
| `PATCH` | `/api/payments/{id}/status` | Auth | Changer statut |
| `POST` | `/api/payments/{id}/mark-paid` | Auth | Marquer payé |
| `DELETE` | `/api/payments/{id}` | Auth | Supprimer |

**Request Body pour POST /api/payments** :
```json
{
  "reservation_id": 1,
  "amount": 1400,
  "method": "cash",  // 'cash', 'card', ou 'transfer'
  "reference": "TRX123456",
  "notes": "Acompte 50%"
}
```

**POST /api/payments/{id}/mark-paid** :
```json
{
  "method": "cash"
}
```

---

### 📄 Documents

| Méthode | Endpoint | Protection | Description |
|---------|----------|------------|-------------|
| `GET` | `/api/documents` | Auth | Liste tous |
| `GET` | `/api/documents/{id}` | Auth | Détails |
| `POST` | `/api/documents` | Auth | Créer document |
| `POST` | `/api/documents/upload` | Auth | Upload fichier |
| `PUT` | `/api/documents/{id}` | Auth | Modifier |
| `DELETE` | `/api/documents/{id}` | Auth | Supprimer |

**POST /api/documents/upload** (FormData) :
```typescript
{
  file: File;                   // Requis
}
```

**Réponse** :
```json
{
  "success": true,
  "fileUrl": "http://127.0.0.1:8000/storage/documents/file.pdf",
  "fileName": "file.pdf",
  "fileSize": 102400
}
```

**POST /api/documents** :
```json
{
  "car_id": 1,
  "type": "insurance",
  "name": "Assurance Auto 2024",
  "file_url": "http://...",
  "expiry_date": "2024-12-31",
  "notes": "Renouveler avant fin d'année"
}
```

---

### 🔧 Maintenance

| Méthode | Endpoint | Protection | Description |
|---------|----------|------------|-------------|
| `GET` | `/api/maintenance` | Auth | Liste tous |
| `GET` | `/api/maintenance/{id}` | Auth | Détails |
| `POST` | `/api/maintenance` | Auth | Créer |
| `PUT` | `/api/maintenance/{id}` | Auth | Modifier |
| `PATCH` | `/api/maintenance/{id}/status` | Auth | Changer statut |
| `DELETE` | `/api/maintenance/{id}` | Auth | Supprimer |

**Request Body pour POST /api/maintenance** :
```json
{
  "car_id": 1,
  "type": "oil_change",
  "description": "Vidange complète + filtre",
  "cost": 500,
  "mileage_at_service": 15000,
  "scheduled_date": "2024-03-15",
  "vendor": "Garage Central",
  "notes": "Utiliser huile synthétique"
}
```

---

### 📝 Contracts

| Méthode | Endpoint | Protection | Description |
|---------|----------|------------|-------------|
| `GET` | `/api/contracts` | Auth | Liste tous |
| `GET` | `/api/contracts/{id}` | Auth | Détails |
| `POST` | `/api/contracts` | Auth | Créer |
| `PUT` | `/api/contracts/{id}` | Auth | Modifier |
| `PATCH` | `/api/contracts/{id}/sign` | Auth | Signer |
| `DELETE` | `/api/contracts/{id}` | Auth | Supprimer |

**Request Body pour POST /api/contracts** :
```json
{
  "reservation_id": 1,
  "language": "fr",
  "start_date": "2024-03-01",
  "end_date": "2024-03-05",
  "total_price": 1400,
  "terms": "Termes du contrat..."
}
```

**PATCH /api/contracts/{id}/sign** :
```json
{
  "signature_url": "http://..."  // Optionnel
}
```

**Réponse** :
```json
{
  "success": true,
  "data": {
    "id": 1,
    "contract_number": "CTR-2024-0001",
    "status": "signed",
    "signed_at": "2024-02-15T14:30:00.000000Z",
    // ... autres champs
  }
}
```

---

### ⚙️ Settings

| Méthode | Endpoint | Protection | Description |
|---------|----------|------------|-------------|
| `GET` | `/api/settings` | **Public** | Récupérer settings |
| `PUT` | `/api/settings` | Auth | Modifier settings |
| `POST` | `/api/settings/logo` | Auth | Upload logo |

**⚠️ IMPORTANT** : `GET /api/settings` doit être **PUBLIC** (hors middleware auth) pour que le frontend puisse charger les couleurs et le logo avant le login.

**Réponse GET /api/settings** :
```json
{
  "success": true,
  "data": {
    "id": "...",
    "logo": "http://127.0.0.1:8000/storage/logos/logo.png",
    "company_name": "Premium Car Rental Morocco",
    "legal_name": "Premium Car Rental SARL",
    "tax_id": "IF123456789",
    "primary_color": "#3B82F6",
    "secondary_color": "#10B981",
    "phone": "+212 5 22 00 00 00",
    "whatsapp": "+212 6 00 00 00 00",
    "email": "contact@premiumcarrental.ma",
    "address": "123 Boulevard Mohammed V",
    "city": "Casablanca",
    "country": "Maroc",
    "map_url": null,
    "facebook": null,
    "instagram": null,
    "twitter": null,
    "working_hours": "Lun-Sam: 8h00-20h00, Dim: 9h00-18h00",
    "default_language": "fr",
    "currency": "MAD",
    "contract_terms": {
      "en": "Standard rental agreement terms...",
      "fr": "Conditions générales de location...",
      "ar": "شروط وأحكام اتفاقية التأجير..."
    },
    "created_at": "...",
    "updated_at": "..."
  }
}
```

---

### 📊 Dashboard

| Méthode | Endpoint | Protection | Description |
|---------|----------|------------|-------------|
| `GET` | `/api/dashboard/stats` | Auth | Statistiques KPIs |

**Réponse** :
```json
{
  "success": true,
  "data": {
    "total_cars": 8,
    "available_cars": 6,
    "total_reservations": 25,
    "pending_reservations": 5,
    "active_reservations": 3,
    "revenue": {
      "today": 0,
      "week": 5600,
      "month": 18500,
      "year": 125000
    },
    "pending_payments": 3,
    "expiring_documents": 2,
    "upcoming_maintenance": 1
  }
}
```

---

## Règles Métier

### Réservations

#### 1. Calcul du Prix Total
```php
$days = Carbon::parse($returnDate)->diffInDays($pickupDate);
$totalPrice = $days * $car->price_per_day;
```

#### 2. Vérification de Disponibilité
Avant de confirmer une réservation, vérifier qu'il n'y a pas de chevauchement :
```php
$overlap = Reservation::where('car_id', $carId)
    ->whereIn('status', ['confirmed', 'active'])
    ->where(function($q) use ($pickupDate, $returnDate) {
        $q->whereBetween('pickup_date', [$pickupDate, $returnDate])
          ->orWhereBetween('return_date', [$pickupDate, $returnDate])
          ->orWhere(function($q2) use ($pickupDate, $returnDate) {
              $q2->where('pickup_date', '<=', $pickupDate)
                 ->where('return_date', '>=', $returnDate);
          });
    })
    ->exists();
```

#### 3. Gestion de la Disponibilité de la Voiture

**Quand le statut devient `confirmed` ou `active`** :
```php
$car->available = false;
$car->save();
```

**Quand le statut devient `refused`, `completed`, ou `cancelled`** :
```php
$car->available = true;
$car->save();
```

---

### Paiements

#### 1. Revenus
Seuls les paiements avec `status = 'paid'` comptent dans les statistiques de revenus.

#### 2. Paiements Partiels
Autorisés. Une réservation peut avoir plusieurs paiements :
- Acompte 50% (cash)
- Solde 50% (card)

---

### Documents

#### 1. Calcul du Statut
```php
if (!$expiryDate) {
    $status = 'valid';
} elseif ($expiryDate->diffInDays(now(), false) <= 30 && !$expiryDate->isPast()) {
    $status = 'expiring';
} elseif ($expiryDate->isPast()) {
    $status = 'expired';
} else {
    $status = 'valid';
}
```

#### 2. Notifications
Créer des notifications admin pour les documents qui expirent dans moins de 30 jours.

---

### Contrats

#### 1. Génération du Numéro
Format : `CTR-{ANNÉE}-{4 chiffres}`

```php
$year = date('Y');
$lastContract = Contract::whereYear('created_at', $year)->latest()->first();
$number = $lastContract ? (int) substr($lastContract->contract_number, -4) + 1 : 1;
$contractNumber = sprintf('CTR-%s-%04d', $year, $number);
```

#### 2. Génération du PDF
Utiliser `dompdf` ou `wkhtmltopdf` pour générer le PDF avec :
- Logo et infos de l'agence (depuis `site_settings`)
- Détails de la réservation
- Détails du client
- Termes du contrat dans la langue sélectionnée

---

## Workflows de Statuts

### Réservation
```
                    ┌──────────┐
    ┌──────────────>│ REFUSED  │
    │               └──────────┘
    │
┌───┴────┐     ┌───────────┐     ┌──────────┐     ┌───────────┐
│PENDING │────>│ CONFIRMED │────>│  ACTIVE  │────>│ COMPLETED │
└────┬───┘     └───────────┘     └──────────┘     └───────────┘
     │             ↓ car.available = false
     │         
     │         ┌───────────┐
     └────────>│ CANCELLED │
               └───────────┘
                   ↓ car.available = true
```

### Paiement
```
┌─────────┐     ┌─────────┐
│ PENDING │────>│  PAID   │
└────┬────┘     └────┬────┘
     │               │
     ▼               ▼
┌─────────┐     ┌──────────┐
│ PARTIAL │     │ REFUNDED │
└─────────┘     └──────────┘
```

### Entretien
```
┌───────────┐     ┌─────────────┐     ┌───────────┐
│ SCHEDULED │────>│ IN_PROGRESS │────>│ COMPLETED │
└─────┬─────┘     └─────────────┘     └───────────┘
      │
      ▼
┌───────────┐
│ CANCELLED │
└───────────┘
```

---

## Format des Réponses

### Succès (entité unique)
```json
{
  "success": true,
  "data": { ... },
  "message": "Optional success message"
}
```

### Succès (liste)
```json
{
  "success": true,
  "data": [ ... ],
  "pagination": {
    "total": 100,
    "per_page": 15,
    "current_page": 1,
    "last_page": 7
  }
}
```

### Erreur de validation (422)
```json
{
  "success": false,
  "message": "Validation error",
  "errors": {
    "email": ["The email field is required."],
    "password": ["The password must be at least 8 characters."]
  }
}
```

### Erreur générale
```json
{
  "success": false,
  "message": "Error description"
}
```

---

## Codes HTTP

| Code | Utilisation |
|------|-------------|
| `200` | GET / PUT / PATCH réussis |
| `201` | POST réussi (création) |
| `204` | DELETE réussi (pas de contenu) |
| `401` | Non authentifié (pas de token ou token invalide) |
| `403` | Accès interdit (pas les permissions) |
| `404` | Ressource introuvable |
| `422` | Erreur de validation |
| `500` | Erreur serveur |

---

## Configuration Laravel

### CORS (config/cors.php)
```php
return [
    'paths' => ['api/*', 'sanctum/csrf-cookie'],
    'allowed_methods' => ['*'],
    'allowed_origins' => [
        'http://localhost:8080',
        'http://localhost:5173',
        'http://localhost:3000',
        env('FRONTEND_URL', 'http://localhost:8080'),
    ],
    'allowed_headers' => ['*'],
    'supports_credentials' => true,
];
```

### Routes (routes/api.php)
```php
// ROUTES PUBLIQUES
Route::post('/login', [AuthController::class, 'login']);
Route::get('/settings', [SettingsController::class, 'show']); // PUBLIC !
Route::get('/cars', [CarController::class, 'index']);
Route::get('/cars/{id}', [CarController::class, 'show']);
Route::post('/reservations', [ReservationController::class, 'store']);

// ROUTES PROTÉGÉES
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/user', [AuthController::class, 'user']);
    
    Route::apiResource('cars', CarController::class)->except(['index', 'show']);
    Route::apiResource('reservations', ReservationController::class)->except(['store']);
    Route::apiResource('payments', PaymentController::class);
    Route::apiResource('documents', DocumentController::class);
    Route::apiResource('maintenance', MaintenanceController::class);
    Route::apiResource('contracts', ContractController::class);
    
    Route::put('/settings', [SettingsController::class, 'update']);
    Route::get('/dashboard/stats', [DashboardController::class, 'stats']);
});
```

---

## Validation

### Exemple pour Cars
```php
$validated = $request->validate([
    'name' => 'required|string|max:255',
    'brand' => 'required|string|max:255',
    'model' => 'required|string|max:255',
    'year' => 'required|integer|min:1900|max:' . (date('Y') + 1),
    'price_per_day' => 'required|numeric|min:0',
    'transmission' => 'required|in:automatic,manual',
    'fuel_type' => 'required|in:petrol,diesel,hybrid,electric',
    'seats' => 'required|integer|min:1|max:9',
    'doors' => 'required|integer|min:2|max:5',
    'luggage' => 'required|integer|min:0|max:10',
    'license_plate' => 'required|string|unique:cars,license_plate',
    'vin' => 'required|string|unique:cars,vin',
    'has_ac' => 'boolean',
    'mileage' => 'integer|min:0',
    'features' => 'json',
    'image' => 'image|mimes:jpeg,jpg,png,webp|max:2048',
    'images.*' => 'image|mimes:jpeg,jpg,png,webp|max:2048',
]);
```

---

## Notes d'Implémentation

### Upload de Fichiers
```php
// Controller
$path = $request->file('image')->store('cars', 'public');
$car->image = $path;

// Retourner l'URL complète
$car->image_url = Storage::url($car->image);
```

### Eager Loading
```php
// Toujours charger les relations pour éviter N+1
$reservations = Reservation::with('car')->get();
$payments = Payment::with('reservation.car')->get();
```

### Soft Deletes (Optionnel)
```php
// Dans les migrations
$table->softDeletes();

// Dans les modèles
use SoftDeletes;
```

---

**FIN DE LA DOCUMENTATION**
