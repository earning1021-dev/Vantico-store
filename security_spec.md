# VANTICO Firestore Security Specification

## 1. Data Invariants
1. **Default Deny**: Every document path not explicitly allowed is denied for both read and write.
2. **Owner-Only Catalog Writes**: Only the authenticated, email-verified store owner (`capcut21431021@gmail.com`) may create, update, or delete `/products/{productId}` documents.
3. **Shopper Read Isolation**: Shoppers (unauthenticated or non-owner signed-in users) may only `get` or `list` products where `resource.data.isVisible == true`. Hidden/draft products are readable strictly by the verified owner.
4. **Immutable Ownership & Timestamps**: `ownerId` and `createdAt` cannot change after creation. `createdAt` and `updatedAt` must equal `request.time`.
5. **Strict Key & Size Bounds**: Every string, number, and array field is explicitly bounded (`name <= 80`, `description <= 1000`, `price >= 0 && price <= 1000000`, `sizes.size() <= 8`, `highlights.size() <= 8`, `imageUrls.size() <= 6`). Shadow fields are rejected via `hasAll`/`hasOnly` on create and `affectedKeys().hasOnly(...)` on update.
6. **Path ID Hardening**: Single-document reads and writes enforce `isValidId(id)` matching `^[a-zA-Z0-9_\-]+$` with `size() <= 128`.

## 2. Adversarial "Dirty Dozen" Payloads (All Must Return PERMISSION_DENIED)
1. **Unauthenticated product create** — buyer tries to add a product without signing in.
2. **Non-owner authenticated create** — another Google account tries to add a product.
3. **Unverified owner email spoof** — matching email with `email_verified: false`.
4. **Shadow field injection on create** — owner creates product with extra key `isAdminOverride: true`.
5. **Negative price manipulation** — product with `price: -500`.
6. **Excessive price injection** — product with `price: 999999999`.
7. **ID poisoning attack** — `productId` containing spaces, slashes, or >128 chars.
8. **Type poisoning on update** — setting `price: "free"` (string instead of number).
9. **Immutable ownerId hijack** — update attempts to change `ownerId` to another UID.
10. **Client-forged timestamp** — setting `updatedAt` to a past/future hardcoded timestamp instead of `request.time`.
11. **Unscoped list query by buyer** — buyer queries `/products` without `where('isVisible', '==', true)`.
12. **Hidden product read by buyer** — buyer tries `getDoc` on a product with `isVisible: false`.
