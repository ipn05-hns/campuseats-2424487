# CampusEats (Matric: 2424487)

**Live App:** https://campuseats-2424487.web.app

CampusEats is a cross-platform campus food ordering web application built with **React**, **Vite**, and **Firebase** (Authentication, Cloud Firestore, and Firebase Hosting) for **BICS 3301 Cross-Platform Software Development** at IIUM.

## Key Features & Highlights
* **Shop & Ordering:** Browse vendors (including **Ipan's Shop**), manage cart items, set pickup details, and track orders in Cloud Firestore.
* **Personal Feature (Matric Digit 7 — Order Notes per Item):** Add, trim, normalize, and attach per-item order notes (`src/features.js` and `CartProvider.jsx`).
* **Performance Optimizations:** Memoized `MenuItemCard` (`memo`), stabilized cart callbacks/context values (`useCallback`, `useMemo`), and lazy-loaded route views (`DashboardPage`, `AdminPage`, `SeedPage`) with `React.lazy` and `Suspense`.
* **Testing & Hosting:** Unit and component tests with **Vitest** and **React Testing Library** (`src/_tests_/`), deployed to Firebase Hosting (`dist/`) with SPA rewrites (`firebase.json`) and Firestore security rules (`firestore.rules`).

## Local Development & Scripts
* Install dependencies: `npm install`
* Run dev server: `npm run dev`
* Run tests once: `npm run test:run`
* Build & deploy to Firebase Hosting: `npm run deploy`