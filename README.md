# CampusEats (Matric: 2424487)

**Live App:** https://campuseats-2424487.web.app

CampusEats is a cross-platform campus food ordering web application built with **React**, **Vite**, and **Firebase** (Authentication, Cloud Firestore, and Firebase Hosting) for **BICS 3301 Cross-Platform Software Development** at IIUM.

## Features
* **Personal Feature (Matric Digit 7 — Order Notes per Item):** Add, trim, normalize, and attach per-item order notes (`src/features.js` and `CartProvider.jsx`).
* **Favourites:** Save and manage favourite orders across vendors with Firestore persistence (`src/features/favourites`).

## Local Development & Scripts
* Install dependencies: `npm install`
* Run dev server: `npm run dev`
* Run tests once: `npm run test:run`
* Build & deploy to Firebase Hosting: `npm run deploy`