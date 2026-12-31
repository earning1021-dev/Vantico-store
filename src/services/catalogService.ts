import {
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type DocumentData,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import type { CatalogProduct } from '../types';

const PRODUCTS_PATH = 'products';
const ADMINS_PATH = 'admins';

function mapDocToProduct(id: string, data: DocumentData): CatalogProduct {
  return {
    id,
    name: typeof data.name === 'string' ? data.name : 'Untitled Product',
    price: typeof data.price === 'number' && Number.isFinite(data.price) ? data.price : 0,
    collection: typeof data.collection === 'string' ? data.collection : 'Signature Release',
    description: typeof data.description === 'string' ? data.description : '',
    sizes: Array.isArray(data.sizes) ? data.sizes.filter((s): s is string => typeof s === 'string').slice(0, 8) : ['S', 'M', 'L', 'XL', 'XXL'],
    highlights: Array.isArray(data.highlights) ? data.highlights.filter((h): h is string => typeof h === 'string').slice(0, 8) : [],
    imageUrls: Array.isArray(data.imageUrls) ? data.imageUrls.filter((u): u is string => typeof u === 'string').slice(0, 6) : [],
    inStock: typeof data.inStock === 'boolean' ? data.inStock : true,
    isVisible: typeof data.isVisible === 'boolean' ? data.isVisible : true,
    isFeatured: typeof data.isFeatured === 'boolean' ? data.isFeatured : false,
    sortOrder: typeof data.sortOrder === 'number' && Number.isFinite(data.sortOrder) ? data.sortOrder : 10,
    ownerId: typeof data.ownerId === 'string' ? data.ownerId : undefined,
    isSeededFallback: false,
  };
}

function sanitizePayloadFields(input: Omit<CatalogProduct, 'ownerId' | 'isSeededFallback'>) {
  const safeName = input.name.trim().slice(0, 80) || 'VANTICO Item';
  const safePrice = Math.min(1000000, Math.max(0, Math.round(Number(input.price) || 0)));
  const safeCollection = input.collection.trim().slice(0, 60);
  const safeDescription = input.description.trim().slice(0, 1000);
  const safeSizes = input.sizes
    .map((s) => s.trim().slice(0, 20))
    .filter(Boolean)
    .slice(0, 8);
  const safeHighlights = input.highlights
    .map((h) => h.trim().slice(0, 140))
    .filter(Boolean)
    .slice(0, 8);
  const safeImageUrls = input.imageUrls
    .map((u) => u.trim().slice(0, 500))
    .filter((u) => u.startsWith('https://') || u.startsWith('http://') || u.startsWith('/'))
    .slice(0, 6);
  const safeSortOrder = Math.min(10000, Math.max(0, Math.round(Number(input.sortOrder) || 0)));

  return {
    name: safeName,
    price: safePrice,
    collection: safeCollection,
    description: safeDescription,
    sizes: safeSizes.length > 0 ? safeSizes : ['M'],
    highlights: safeHighlights,
    imageUrls: safeImageUrls,
    inStock: Boolean(input.inStock),
    isVisible: Boolean(input.isVisible),
    isFeatured: Boolean(input.isFeatured),
    sortOrder: safeSortOrder,
  };
}

export function subscribeCatalogProducts(
  isOwnerView: boolean,
  onProducts: (products: CatalogProduct[]) => void,
  onError?: (message: string) => void,
): () => void {
  const colRef = collection(db, PRODUCTS_PATH);
  // Enforce visible-only query for buyers (matches Firestore security rules).
  const q = isOwnerView
    ? query(colRef, limit(100))
    : query(colRef, where('isVisible', '==', true), limit(100));

  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs
        .map((snap) => mapDocToProduct(snap.id, snap.data()))
        .sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name));
      onProducts(items);
    },
    (error) => {
      console.warn('Catalog listener error:', error);
      if (onError) {
        onError(error instanceof Error ? error.message : 'Could not load catalog');
      }
      try {
        handleFirestoreError(error, OperationType.LIST, PRODUCTS_PATH);
      } catch {
        // Keep storefront UI responsive with fallback product if rules/network reject
      }
    },
  );
}

export async function ensureAdminRecord(uid: string, email: string): Promise<void> {
  const ref = doc(db, ADMINS_PATH, uid);
  try {
    await setDoc(ref, {
      email,
      role: 'owner',
      createdAt: serverTimestamp(),
    });
  } catch {
    // Record may already exist (update is disallowed by rules); safe to ignore
  }
}

export async function createProductInFirestore(
  product: Omit<CatalogProduct, 'ownerId' | 'isSeededFallback'>,
  ownerUid: string,
): Promise<void> {
  const safeId = product.id.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128);
  const path = `${PRODUCTS_PATH}/${safeId}`;
  const clean = sanitizePayloadFields(product);
  try {
    await setDoc(doc(db, PRODUCTS_PATH, safeId), {
      id: safeId,
      ...clean,
      ownerId: ownerUid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateProductInFirestore(
  product: Omit<CatalogProduct, 'ownerId' | 'isSeededFallback'>,
): Promise<void> {
  const safeId = product.id.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128);
  const path = `${PRODUCTS_PATH}/${safeId}`;
  const clean = sanitizePayloadFields(product);
  try {
    await updateDoc(doc(db, PRODUCTS_PATH, safeId), {
      ...clean,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteProductFromFirestore(productId: string): Promise<void> {
  const safeId = productId.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128);
  const path = `${PRODUCTS_PATH}/${safeId}`;
  try {
    await deleteDoc(doc(db, PRODUCTS_PATH, safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
