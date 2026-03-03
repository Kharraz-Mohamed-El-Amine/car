# 🧹 Rapport de Nettoyage Supabase

## ✅ Imports Nettoyés
- `src/contexts/AuthContext.tsx` – imports Supabase retirés, contexte remplacé
- `src/hooks/useCars.ts` – import Supabase et types Database retirés
- `src/hooks/useReservations.ts` – import Supabase et types Database retirés
- `src/hooks/useDocuments.ts` – import Supabase et types Database retirés
- `src/hooks/useMaintenance.ts` – import Supabase et types Database retirés
- `src/hooks/usePayments.ts` – import Supabase et types Database retirés
- `src/hooks/useContracts.ts` – import Supabase et types Database retirés
- `src/hooks/useNotifications.ts` – import Supabase et types Database retirés
- `src/hooks/useSiteSettings.ts` – import Supabase et types Database retirés
- `src/hooks/useDashboardStats.ts` – import Supabase retiré

## ✅ Fichiers Modifiés
- `package.json` – dépendance `@supabase/supabase-js` supprimée
- `src/contexts/AuthContext.tsx` – remplacé par le contexte prêt Laravel (login, logout, signUp stub, isAdmin)
- `src/pages/admin/AdminLoginPage.tsx` – utilise `login` au lieu de `signIn`
- `src/components/layout/AdminLayout.tsx` – utilise `logout` au lieu de `signOut`
- `src/hooks/useCars.ts` – code Supabase commenté, mocks + TODO
- `src/hooks/useReservations.ts` – idem
- `src/hooks/useDocuments.ts` – idem
- `src/hooks/useMaintenance.ts` – idem
- `src/hooks/usePayments.ts` – idem
- `src/hooks/useContracts.ts` – idem
- `src/hooks/useNotifications.ts` – idem
- `src/hooks/useSiteSettings.ts` – idem
- `src/hooks/useDashboardStats.ts` – idem

## ✅ Fichiers Créés
- `src/services/api.ts` – stubs pour auth, settings, cars, reservations (TODO Laravel)

## ✅ Fichiers Supprimés
- `src/integrations/supabase/client.ts`
- `src/integrations/supabase/types.ts`

## ⚠️ Code Commenté (Références)
- **useCars** : requêtes Supabase (select cars, available, insert, update, delete, toggle availability) commentées avec `/* ... */`, mocks retournent `[]` ou lèvent "Not implemented yet".
- **useReservations** : idem (list, by id, create, update, updateStatus, delete) + logique mise à jour `cars.available` commentée.
- **useDocuments** : idem (list, by car, expiring, create, update, delete).
- **useMaintenance** : idem (list, by car, upcoming, create, update, delete).
- **usePayments** : idem (list, by reservation, create, update, mark paid, delete, pending).
- **useContracts** : idem (list, by reservation, create, update, sign, delete).
- **useNotifications** : idem (list, unread count, mark read, mark all read, clear).
- **useSiteSettings** : idem (get, update).
- **useDashboardStats** : idem (Promise.all sur cars, reservations, payments, documents, maintenance).

## 📝 Prochaines Étapes
1. Exécuter `npm install` dans `frontend` pour mettre à jour `node_modules` (suppression de `@supabase/supabase-js`).
2. Lancer `npm run dev` pour vérifier que le projet démarre.
3. Implémenter les fonctions dans `src/services/api.ts` avec l’API Laravel.
4. Dans `AuthContext`, appeler `api.login()` / `api.getUser()` et gérer le token (localStorage).
5. Adapter les hooks (useCars, useReservations, etc.) pour appeler les endpoints Laravel au lieu des mocks.

## ⚠️ Erreurs TypeScript
Aucune erreur TypeScript après les modifications (`npx tsc --noEmit` OK).

## 📌 Notes
- **ProtectedRoute** et **AdminLoginPage** utilisent `user`, `isAdmin`, `isLoading` ; le nouveau `AuthContext` expose `isAdmin: !!user && user.role === 'admin'`.
- **LandingPage** et **CarsSection** s’appuient sur le format snake_case des voitures (`price_per_day`, etc.) ; le type `CarRow` dans `useCars.ts` conserve ce format pour la future API Laravel.
- Les types partagés (`Car`, `Reservation`, `Payment`, etc.) viennent de `src/types/index.ts`.
