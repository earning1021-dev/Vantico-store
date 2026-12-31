import { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signOut, type User } from 'firebase/auth';
import { Fingerprint, Home, Info, MessageSquare, Plus, ShoppingBag } from 'lucide-react';
import { auth, OWNER_EMAIL } from './firebase';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { PhotoUploadDrawer } from './components/PhotoUploadDrawer';
import { OwnerAccessModal } from './components/OwnerAccessModal';
import { OwnerStudioDrawer } from './components/OwnerStudioDrawer';
import { OwnerProductModal } from './components/OwnerProductModal';
import { HomePage } from './pages/HomePage';
import { ShopPage } from './pages/ShopPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { DEFAULT_PRODUCT, getPhotoKey } from './data/product';
import {
  createProductInFirestore,
  deleteProductFromFirestore,
  subscribeCatalogProducts,
  updateProductInFirestore,
} from './services/catalogService';
import type { CatalogProduct, PageRoute, SizeOption, UploadedPhotosMap } from './types';

const STORAGE_PHOTOS_KEY = 'vantico_uploaded_photos_v1';
const VALID_ROUTES: PageRoute[] = ['home', 'shop', 'product', 'about', 'contact'];

function parseRouteFromHash(): PageRoute {
  const raw = window.location.hash.replace(/^#\/?/, '').trim().toLowerCase();
  if (raw === 'owner') return 'home';
  if (VALID_ROUTES.includes(raw as PageRoute)) {
    return raw as PageRoute;
  }
  return 'home';
}

function loadSavedPhotos(): UploadedPhotosMap {
  try {
    const raw = window.localStorage.getItem(STORAGE_PHOTOS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as UploadedPhotosMap) : {};
  } catch {
    return {};
  }
}

export default function App() {
  const [route, setRoute] = useState<PageRoute>(() => parseRouteFromHash());
  const [selectedSize, setSelectedSize] = useState<SizeOption>('M');
  const [activeSlotIndex, setActiveSlotIndex] = useState(0);
  const [selectedProductId, setSelectedProductId] = useState<string>(DEFAULT_PRODUCT.id);
  const [photos, setPhotos] = useState<UploadedPhotosMap>(() => loadSavedPhotos());

  // Firebase Auth & Owner Fingerprint Studio State
  const [user, setUser] = useState<User | null>(null);
  const [ownerUnlocked, setOwnerUnlocked] = useState(false);
  const [ownerAccessOpen, setOwnerAccessOpen] = useState(
    () => window.location.hash.replace(/^#\/?/, '').trim().toLowerCase() === 'owner',
  );
  const [ownerStudioOpen, setOwnerStudioOpen] = useState(false);
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<CatalogProduct | null>(null);
  const [photoDrawerOpen, setPhotoDrawerOpen] = useState(false);

  // Live Firestore Catalog
  const [remoteProducts, setRemoteProducts] = useState<CatalogProduct[]>([]);

  const isOwnerAccount = Boolean(
    user &&
      user.emailVerified &&
      user.email?.toLowerCase() === OWNER_EMAIL.toLowerCase(),
  );

  // Owner edit mode ONLY activates after Google owner verification + Fingerprint/PIN unlock
  const isOwnerUnlocked = isOwnerAccount && ownerUnlocked;

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      if (
        !nextUser ||
        !nextUser.emailVerified ||
        nextUser.email?.toLowerCase() !== OWNER_EMAIL.toLowerCase()
      ) {
        setOwnerUnlocked(false);
      }
    });
    return unsubscribe;
  }, []);

  // Subscribe to Firestore products (strictly visible-only for buyers)
  useEffect(() => {
    const unsubscribe = subscribeCatalogProducts(
      isOwnerAccount,
      (items) => setRemoteProducts(items),
    );
    return unsubscribe;
  }, [isOwnerAccount]);

  const products = useMemo<CatalogProduct[]>(() => {
    if (remoteProducts.length > 0) {
      return remoteProducts;
    }
    return [DEFAULT_PRODUCT];
  }, [remoteProducts]);

  const activeProduct = useMemo<CatalogProduct>(() => {
    return products.find((p) => p.id === selectedProductId) ?? products[0] ?? DEFAULT_PRODUCT;
  }, [products, selectedProductId]);

  useEffect(() => {
    const onHashChange = () => {
      const raw = window.location.hash.replace(/^#\/?/, '').trim().toLowerCase();
      if (raw === 'owner') {
        if (isOwnerUnlocked) {
          setOwnerStudioOpen(true);
        } else {
          setOwnerAccessOpen(true);
        }
        return;
      }
      setRoute(parseRouteFromHash());
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [isOwnerUnlocked]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_PHOTOS_KEY, JSON.stringify(photos));
    } catch {
      // Ignore quota errors gracefully
    }
  }, [photos]);

  const navigate = (nextRoute: PageRoute) => {
    setRoute(nextRoute);
    const targetHash = nextRoute === 'home' ? '#/' : `#/${nextRoute}`;
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenProduct = (productId: string, slotIndex = 0) => {
    setSelectedProductId(productId);
    setActiveSlotIndex(slotIndex);
    navigate('product');
  };

  const handleUploadPhoto = (slotId: string, dataUrl: string) => {
    const key = getPhotoKey(activeProduct.id, slotId);
    setPhotos((prev) => ({ ...prev, [key]: dataUrl }));
  };

  const handleRemovePhoto = (slotId: string) => {
    const key = getPhotoKey(activeProduct.id, slotId);
    setPhotos((prev) => {
      const next = { ...prev };
      delete next[key];
      if (activeProduct.id === DEFAULT_PRODUCT.id) {
        delete next[slotId];
      }
      return next;
    });
  };

  const handleClearAllPhotos = () => {
    setPhotos((prev) => {
      const next = { ...prev };
      Object.keys(next).forEach((k) => {
        if (k.startsWith(`${activeProduct.id}::`) || (activeProduct.id === DEFAULT_PRODUCT.id && !k.includes('::'))) {
          delete next[k];
        }
      });
      return next;
    });
  };

  // Current product local photo map for PhotoUploadDrawer
  const activeProductLocalPhotos = useMemo<UploadedPhotosMap>(() => {
    const mapped: UploadedPhotosMap = {};
    const prefix = `${activeProduct.id}::`;
    Object.entries(photos).forEach(([k, v]) => {
      if (k.startsWith(prefix)) {
        mapped[k.slice(prefix.length)] = v;
      } else if (activeProduct.id === DEFAULT_PRODUCT.id && !k.includes('::')) {
        mapped[k] = v;
      }
    });
    return mapped;
  }, [photos, activeProduct.id]);

  const handleSaveProduct = async (
    payload: Omit<CatalogProduct, 'ownerId' | 'isSeededFallback'>,
    isNew: boolean,
  ) => {
    if (!user || !isOwnerUnlocked) {
      throw new Error('Owner authentication required');
    }
    if (isNew) {
      await createProductInFirestore(payload, user.uid);
    } else {
      await updateProductInFirestore(payload);
    }
    setSelectedProductId(payload.id);
  };

  const handleDeleteProduct = async (productId: string) => {
    if (!user || !isOwnerUnlocked) {
      throw new Error('Owner authentication required');
    }
    await deleteProductFromFirestore(productId);
    if (selectedProductId === productId) {
      setSelectedProductId(DEFAULT_PRODUCT.id);
    }
  };

  const handleOpenOwnerEntry = () => {
    if (isOwnerUnlocked) {
      setOwnerStudioOpen(true);
    } else {
      setOwnerAccessOpen(true);
    }
  };

  const handleOpenAddProduct = () => {
    setEditingProduct(null);
    setProductModalOpen(true);
  };

  const handleOpenEditProduct = (product: CatalogProduct) => {
    setEditingProduct(product);
    setProductModalOpen(true);
  };

  const handleSignOutOwner = async () => {
    setOwnerUnlocked(false);
    setOwnerStudioOpen(false);
    await signOut(auth);
  };

  const nextSortOrder =
    products.reduce((max, p) => Math.max(max, p.sortOrder), 0) + 1;

  return (
    <div className="min-h-dvh flex flex-col bg-[#080808] text-[#F5F2EB]">
      <Header currentRoute={route} onNavigate={navigate} />

      <main className={`flex-1 ${route !== 'product' ? 'pb-16 md:pb-0' : ''}`}>
        {route === 'home' && (
          <HomePage
            products={products}
            photos={photos}
            selectedSize={selectedSize}
            onSelectSize={setSelectedSize}
            onNavigate={navigate}
            onOpenProduct={(id) => handleOpenProduct(id, 0)}
            onOpenUploader={isOwnerUnlocked ? () => setPhotoDrawerOpen(true) : undefined}
          />
        )}

        {route === 'shop' && (
          <ShopPage
            products={products}
            photos={photos}
            selectedSize={selectedSize}
            onSelectSize={setSelectedSize}
            onOpenProductWithSlot={handleOpenProduct}
            isOwnerUnlocked={isOwnerUnlocked}
            onOwnerAddProduct={handleOpenAddProduct}
            onOwnerEditProduct={handleOpenEditProduct}
          />
        )}

        {route === 'product' && (
          <ProductDetailPage
            product={activeProduct}
            photos={photos}
            selectedSize={selectedSize}
            onSelectSize={setSelectedSize}
            activeSlotIndex={activeSlotIndex}
            onChangeSlotIndex={setActiveSlotIndex}
            onOpenUploader={() => setPhotoDrawerOpen(true)}
            isOwnerUnlocked={isOwnerUnlocked}
            onOwnerEditProduct={handleOpenEditProduct}
          />
        )}

        {route === 'about' && <AboutPage onNavigate={navigate} />}

        {route === 'contact' && <ContactPage selectedSize={selectedSize} />}
      </main>

      <Footer
        onNavigate={navigate}
        onOpenOwnerAccess={handleOpenOwnerEntry}
        isOwnerUnlocked={isOwnerUnlocked}
      />

      {/* Mobile thumb-zone bottom tab bar (hidden on PDP where sticky buy bar takes thumb zone) */}
      {route !== 'product' && (
        <nav
          aria-label="Mobile quick navigation"
          className="md:hidden fixed bottom-0 left-0 right-0 z-30 border-t border-[#D4AF37]/15 bg-[#0A0A0A]/95 backdrop-blur-md grid grid-cols-4 min-h-[56px] pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))]"
        >
          {[
            { label: 'Home', route: 'home' as PageRoute, Icon: Home },
            { label: 'Shop', route: 'shop' as PageRoute, Icon: ShoppingBag },
            { label: 'About', route: 'about' as PageRoute, Icon: Info },
            { label: 'Contact', route: 'contact' as PageRoute, Icon: MessageSquare },
          ].map(({ label, route: target, Icon }) => {
            const active = route === target;
            return (
              <button
                key={target}
                type="button"
                onClick={() => navigate(target)}
                className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors cursor-pointer ${
                  active ? 'text-[#E8C96A]' : 'text-[#8A8579] hover:text-[#F5F2EB]'
                }`}
              >
                <Icon className="w-[18px] h-[18px]" strokeWidth={active ? 2 : 1.6} />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>
      )}

      {/* PRIVATE OWNER-ONLY FLOATING + BUTTON — never rendered for buyers */}
      {isOwnerUnlocked && (
        <button
          type="button"
          onClick={() => setOwnerStudioOpen(true)}
          aria-label="Add or manage products"
          title="Owner Studio — Add products & prices"
          className="fixed bottom-20 right-4 md:bottom-7 md:right-7 z-40 inline-flex h-14 w-14 items-center justify-center rounded-full btn-gold shadow-xl shadow-black/50 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C96A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#080808]"
        >
          <Plus className="w-6 h-6" strokeWidth={2.5} />
        </button>
      )}

      {/* If owner is signed in on their phone but currently locked, show subtle fingerprint unlock button ONLY for them */}
      {isOwnerAccount && !ownerUnlocked && (
        <button
          type="button"
          onClick={() => setOwnerAccessOpen(true)}
          aria-label="Unlock Owner Studio with fingerprint"
          title="Unlock Owner Studio"
          className="fixed bottom-20 right-4 md:bottom-7 md:right-7 z-40 inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#141414] border border-[#D4AF37]/45 text-[#E8C96A] shadow-lg shadow-black/40 hover:border-[#D4AF37] transition-colors cursor-pointer"
        >
          <Fingerprint className="w-5 h-5" />
        </button>
      )}

      <OwnerAccessModal
        open={ownerAccessOpen}
        user={user}
        isOwnerAccount={isOwnerAccount}
        onClose={() => setOwnerAccessOpen(false)}
        onUnlocked={() => {
          setOwnerUnlocked(true);
          setOwnerAccessOpen(false);
          setOwnerStudioOpen(true);
        }}
      />

      <OwnerStudioDrawer
        open={ownerStudioOpen}
        ownerEmail={user?.email || OWNER_EMAIL}
        products={products}
        onClose={() => setOwnerStudioOpen(false)}
        onAddProduct={handleOpenAddProduct}
        onEditProduct={handleOpenEditProduct}
        onLockStudio={() => setOwnerUnlocked(false)}
        onSignOut={handleSignOutOwner}
      />

      <OwnerProductModal
        open={productModalOpen}
        product={editingProduct}
        nextSortOrder={nextSortOrder}
        onClose={() => setProductModalOpen(false)}
        onSave={handleSaveProduct}
        onDelete={handleDeleteProduct}
      />

      <PhotoUploadDrawer
        open={photoDrawerOpen}
        photos={activeProductLocalPhotos}
        onClose={() => setPhotoDrawerOpen(false)}
        onUploadPhoto={handleUploadPhoto}
        onRemovePhoto={handleRemovePhoto}
        onClearAll={handleClearAllPhotos}
      />
    </div>
  );
}
