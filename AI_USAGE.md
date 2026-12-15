# AI Usage Log

## Week 1
- Tool(s): Claude 3.5 Sonnet / Gemini
- What I asked for: Review JSX rules for closing tags and toFixed formatting.
- What I kept, changed or rejected, and why: Kept JSX fragment wrapper for App.jsx and proper class-to-className changes.
- One thing the AI got wrong and how I fixed it: AI initially suggested class instead of className, which I corrected.

## Week 2
- Tool(s): Gemini
- What I asked for: State management structure for cart arrays without mutating via push().
- What I kept, changed or rejected, and why: Used setCart((prev) => [...prev, item]) immutable pattern.
- One thing the AI got wrong and how I fixed it: AI initially used array index as key in map(), changed to unique item.id.

## Week 3
- Tool(s): Gemini
- What I asked for: AbortController pattern for useEffect and form validation handling.
- What I kept, changed or rejected, and why: Kept abort controller return cleanup function; custom validated strings without third party libraries.
- One thing the AI got wrong and how I fixed it: AI initially forgot to filter out items when qty reaches 0 in handleChangeQty, added .filter(l => l.qty > 0).

## Week 4
- Tool(s): Gemini
- What I asked for: React Router 8 nested routes syntax with Layout Outlet and Context integration.
- What I kept, changed or rejected, and why: Adopted BrowserRouter without separate router package; placed CartProvider inside BrowserRouter.
- One thing the AI got wrong and how I fixed it: AI initially suggested react-router-dom, which was replaced with react-router for React Router 8 standard.

## Week 5
- Tool(s): Gemini
- What I asked for: Debugging TypeError in Header.jsx cart badge count and preserving route state in ProtectedRoute.jsx.
- What I kept, changed or rejected, and why: Kept passing `state={{ from: location.pathname }}` to redirect users back after login; rejected generic navbar boilerplate and wrote Firebase setup, AuthProvider, and personal feature logic myself.
- One thing the AI got wrong and how I fixed it: AI assumed the cart array in useCart() was named `items` instead of `cart` and used wrong CSS class names (`site-header` and `brand`), which I fixed to match my existing state and `header` classes.

## Week 6
- Tool(s): Gemini
- What I asked for: Clarifying the difference between `useVendors.js` and `useVendor.js`, checking Firestore `onSnapshot` cleanup and `writeBatch` patterns, troubleshooting Vite OXC parse errors, and structuring per-user Firestore subcollections for saving favourite items and orders.
- What I kept, changed or rejected, and why: Kept the single cleanup wrapper in `useVendor.js` and separate `favouriteItems` and `favouriteOrders` subcollections under `users/{uid}`; wrote the Firestore service functions, per-item order notes (`items[].note`), and UI layout myself while adapting `OrdersPage.jsx`, `MenuItemCard.jsx`, and `FavouritesPage.jsx` to match my existing card styles.
- One thing the AI got wrong and how I fixed it: Two example snippets included trailing explanatory bullet lines below the closing braces, causing Vite `[PARSE_ERROR]` build errors in `CartProvider.jsx` and `CheckoutForm.jsx`, which I fixed by removing the extra non-code lines at the bottom of both files.

## Week 7
- **Tool Used:** Gemini
- **Purpose:** Troubleshooting `WriteBatch.set()` undefined field errors, resolving React DOM nesting warnings in `CartPage.jsx`, refining `firestore.rules` helper functions, and verifying Rules Playground simulation inputs.
- **How Output Was Used & Verified:**
  - Inspected AI-suggested fixes for propagating `vendorId` and `vendorOwnerUid` from `VendorPage.jsx` into `src/services/orders.js` and tested order placement end-to-end in the live app (`Order #9C6r`).
  - Reviewed and published the updated `firestore.rules` in both VS Code and the Firebase Console Rules editor, then independently ran all three Rules Playground simulations (`get` allowed on own order, `update` denied on vendor menu for student, and `update` denied on locked order fields) to capture verification screenshots in `docs/m2/`.

## Week 8
- **Tool Used:** Gemini
- **Purpose:** Configuring Vitest with `jsdom` in `vite.config.js`, refactoring `CartProvider.jsx` with `useCallback`/`useMemo`, splitting admin/vendor routes with `React.lazy` and `Suspense`, writing unit/component tests for checkout, menu cards, protected routes, and per-item order notes, and deploying to Firebase Hosting.
- **How Output Was Used & Verified:**
  - Reviewed and adapted AI-generated `CartProvider` memoization so existing per-item note handlers (`setItemNote` / `updateNote`) remained intact.
  - Fixed a duplicate `export default` syntax issue in `vite.config.js` before running `npm run test:run` and verifying all test suites pass.
  - Verified `npm run deploy` published both `dist/` and `firestore.rules` to `https://campuseats-2424487.web.app`, tested deep links (`/orders`) directly in the browser, and saved verification screenshots in `docs/m2/`.