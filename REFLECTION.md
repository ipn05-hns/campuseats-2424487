# Reflection - Week 1

1. **Difference between imperative and declarative UI:**
Imperative UI (vanilla DOM) requires explicitly writing step-by-step DOM mutations (e.g. `document.createElement`, `appendChild`). Declarative UI (React) allows us to describe the intended UI state via JSX, letting React calculate and apply the mutations efficiently.

2. **Why must component names start with a capital letter?**
JSX treats lowercase tag names as standard built-in HTML tags (e.g. `<div>`). Capitalized tags signal to React that the tag is a custom component.

3. **What does `<>...</>` (Fragment) do?**
A fragment groups multiple adjacent elements without adding an extra node to the real DOM tree.

4. **Benefit of splitting UI into small components:**
Encapsulation, reusability, and modular testability.

## Week 6

### 1. End-to-End Flow of Placing an Order
When I click **Place order** on the Cart page, `CheckoutForm` validates the input fields and calls `handlePlaceOrder(details)` in `CartPage.jsx`. Inside `handlePlaceOrder`, it awaits `placeOrders(user, cart, details)` in `src/services/orders.js`, which groups the cart items by `vendorId` and uses `writeBatch(db)` along with `serverTimestamp()` to atomically create one document per vendor in the top-level `orders` collection. Once `batch.commit()` resolves, `handlePlaceOrder` calls `clearCart()` to empty the local cart and `navigate('/orders')` to switch to the Orders page. When `OrdersPage` mounts, `useMyOrders` invokes `subscribeToMyOrders(user.uid, ...)`, which opens a real-time Firestore `onSnapshot` listener filtered by `where('studentUid', '==', uid)`. Firestore immediately pushes the newly created order documents into the listener callback, updating the hook's `orders` state automatically. Because `onSnapshot` keeps the React state synchronized with the cloud database on every change, I never call `setOrders` manually after placing, updating, or cancelling an order.

### 2. Why `orders` Is Top-Level and Why Fields Are Copied
`orders` is stored as a top-level collection rather than nested inside `users/{uid}/orders` or `vendors/{vendorId}/orders` because both sides of the marketplace need to query it across boundaries: a student needs a single query for all their orders across different stalls (`where('studentUid', '==', uid)`), and a vendor will need a single query for all incoming orders across different students (`where('vendorId', '==', vendorId)`). In addition, each order document copies `vendorName` and each line item's `name`, `price`, and `note` instead of storing only foreign IDs so that historical receipts stay accurate even if a stall later renames a dish, updates its price, or deletes the menu item. Copying these fields also avoids performing extra follow-up Firestore reads for every vendor and menu document just to render the **My Orders** screen.

### 3. Matric Digit 7 Feature & Favourites Feature
For my matric number ending in **7**, I implemented **order notes per item**, which lets students attach custom preparation notes to individual dishes before checking out. In Firestore, each document at `orders/{orderId}` stores an `items` array of maps containing `{ itemId, name, price, qty, note }`, saving `items[].note` (defaulting to `''` when blank). On `OrdersPage.jsx`, the note is read and rendered underneath the item name using:
`{line.note && <em style={{ display: 'block', color: '#64748b', fontSize: '0.85rem' }}>Note: &ldquo;{line.note}&rdquo;</em>}`

Alongside this, I added a **Favourites** feature accessible via `/favourites` in the navbar that stores favourite menu items under `users/{uid}/favouriteItems/{itemId}` and favourite orders under `users/{uid}/favouriteOrders/{orderId}` with live `onSnapshot` updates, supporting one-click re-adding and reordering into the cart.

### Bug Encountered & Fix
While wiring up `CartProvider.jsx` and `CheckoutForm.jsx`, Vite threw a `[PARSE_ERROR] Expected a semicolon or an implicit semicolon after a statement` build error because plain-text markdown summary notes were accidentally pasted below the closing braces of those files. Removing the stray trailing lines outside the JavaScript code resolved the transform error immediately.

## Week 7

### What I Built & Verified
- Implemented role-based Firestore Security Rules (`firestore.rules`) covering `users`, `vendors`, `menu`, `orders`, and user `favouriteItems` / `favouriteOrders` subcollections.
- Added safe `vendorOwner(vendorId)` lookup logic using `exists()` checks so order creation validates `studentUid == request.auth.uid`, `status == 'Received'`, and `vendorOwnerUid == vendorOwner(vendorId)`.
- Enforced field-level update constraints on `orders`: vendors can only modify `status`, while students can only modify `pickupTime` or delete an order while `status == 'Received'`.
- Verified rules in the Firebase Rules Playground (`fig-2-1-playground-allowed.png`, `fig-2-2-playground-denied.png`, and `fig-3-2-feature-rule.png`) and placed a live end-to-end test order (`#9C6r` at Kafe Mahallah Aminah).

### Challenges & Debugging
- **Undefined `vendorId` in `WriteBatch.set()`:** Placing an order initially failed because `vendorId` and `vendorOwnerUid` were not propagated onto menu items in `VendorPage.jsx`. Attaching `vendorId`, `vendorName`, and `vendorOwnerUid` when mapping `menu` items and adding safe fallbacks in `placeOrders()` resolved the batch write error.
- **Nested `<li>` Hydration Warning in `CartPage.jsx`:** Wrapping `<CartItem />` (which already renders a root `<li>`) inside another `<li>` triggered a React DOM nesting warning; replacing the outer wrapper resolved the warning cleanly.
- **Order Creation Permissions:** Ensuring `vendorOwner(vendorId)` safely checks document existence and matching `vendorOwnerUid` with the vendor document's `ownerUid` allowed valid student orders to commit while blocking unauthorized edits.

## Week 8

### 1. Tests & Bugs They Catch
- **`validation.test.js` (`validateCheckout`):** Verifies valid order inputs pass cleanly, missing `name`/`mahallah`/`pickupTime` fields return all expected error keys, and out-of-hours pickup times like `23:15` are rejected. This catches regressions where invalid or after-hours orders could slip through checkout.
- **`MenuItemCard.test.jsx`:** Checks that item names and two-decimal `RM` prices render accurately, clicking **Add to cart** passes the item object to `onAdd`, and unavailable items disable the action button. This prevents students from adding sold-out dishes or seeing broken price formatting.
- **`ProtectedRoute.test.jsx`:** Mocks `useAuth` to confirm unauthenticated guests visiting `/orders` are redirected to `/login`, while signed-in users see the protected route. This catches broken auth guards without needing live Firebase credentials in CI/tests.
- **`orderNotes.test.js` (Matric Digit 7 — Order notes per item):** Tests `normalizeOrderNote` and `attachNoteToCartLine` across normal notes with extra whitespace, spaces-only strings, and overly long inputs (>120 chars). This ensures whitespace-only notes are stripped cleanly and oversized text never bloats cart/order documents.

### 2. Deployment & Issue Resolved
- After configuring Vitest and optimizing re-renders (`memo` on `MenuItemCard`, `useCallback`/`useMemo` in `CartProvider`, and `React.lazy` + `Suspense` for `DashboardPage`, `AdminPage`, and `SeedPage`), I initialized Firebase Hosting (`firebase init hosting` with `dist` as public directory and SPA rewrite enabled) and ran `npm run deploy`.
- The app is live at `https://campuseats-2424487.web.app`.
- **Problem & Fix:** Initially, running `vite build` bundled everything into a single large JS chunk (>500 kB) before route-level lazy splitting was wired up, and direct navigation to `/orders` requires the `** -> /index.html` rewrite in `firebase.json`. Adding `React.lazy` + `Suspense` split `DashboardPage` and `AdminPage` into separate chunks, and keeping the rewrite in `firebase.json` ensured deep links like `/orders` load reliably on refresh.

### 3. One Decision I Would Change (Weeks 5–8)
- Looking back across Weeks 5–8, I would extract pure business logic and validation helpers (`validation.js` and `features.js`) into standalone modules from Week 5 instead of keeping them inside React components until Week 8. Separating pure logic earlier makes edge cases (such as trimming per-item order notes and propagating `vendorOwnerUid`) much easier to unit-test immediately as features are built rather than refactoring right before deployment.