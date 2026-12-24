import { Routes, Route, Navigate, useNavigate, useLocation, Link } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { CartProvider } from './contexts/CartContext';
import { Product } from './types/product';
import { getAllProducts } from './services/products';
import { selectHomepageProducts } from './utils/product';
import Header from './components/Header';
import Hero from './components/Hero';
import CollectionGrid from './components/CollectionGrid';
import ProductGrid from './components/ProductGrid';
import BrandStory from './components/BrandStory';
import FabricStory from './components/FabricStory';
import CampaignBanner from './components/CampaignBanner';
import Testimonials from './components/Testimonials';
import Newsletter from './components/Newsletter';
import Footer from './components/Footer';
import Shop from './pages/Shop';
import ProductDetail from './pages/ProductDetail';
import Gallery from './pages/Gallery';
import Blog from './pages/Blog';
import BlogPostDetail from './pages/BlogPostDetail';
import Cart from './pages/Cart';
import Contact from './pages/Contact';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
import UserProfile from './pages/UserProfile';
import PaymentSuccess from './pages/PaymentSuccess';
import InfoPage from './pages/InfoPage';
import NotFound from './pages/NotFound';

function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getAllProducts()
      .then((data) => {
        if (active) setProducts(data);
      })
      .catch((err) => {
        console.error('Error loading homepage catalog:', err);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const featuredProducts = selectHomepageProducts(products, 8);

  return (
    <>
      <Hero />

      <CollectionGrid products={products} loading={loading} />

      {/* Section C: Best Sellers / Signature Essentials */}
      <section className="py-20 sm:py-24 lg:py-28 bg-white border-t border-ivory">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-10 sm:mb-14 lg:mb-16">
            <div>
              <p className="label-uppercase text-stone mb-3">Best Sellers</p>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-medium text-obsidian leading-[1.08]">
                Signature Essentials
              </h2>
            </div>
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.16em] text-obsidian border-b border-obsidian pb-1 hover:text-espresso hover:border-espresso transition-colors w-fit"
            >
              Shop All
              <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
            </Link>
          </div>

          <ProductGrid
            products={featuredProducts}
            allProducts={products}
            columns={4}
            loading={loading}
            skeletonCount={8}
          />
        </div>
      </section>

      <BrandStory />

      <FabricStory products={products} />

      <CampaignBanner />

      <Testimonials />

      <Newsletter />
    </>
  );
}

function ProtectedAdminRoute({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/admin/login" replace />;
  }

  return <>{children}</>;
}

function AppContent() {
  const navigate = useNavigate();
  const location = useLocation();
  const keySequenceRef = useRef('');
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!location.hash) {
      window.scrollTo(0, 0);
    }
  }, [location.pathname, location.hash]);

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const isInputField =
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable;

      if (isInputField) {
        return;
      }

      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }

      keySequenceRef.current += e.key.toLowerCase();

      if (keySequenceRef.current.includes('cardinaladmin')) {
        keySequenceRef.current = '';
        navigate('/admin/login');
        return;
      }

      timeoutRef.current = setTimeout(() => {
        keySequenceRef.current = '';
      }, 3000);
    };

    document.addEventListener('keydown', handleKeyPress);

    return () => {
      document.removeEventListener('keydown', handleKeyPress);
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [navigate]);

  return (
    <div className="min-h-screen flex flex-col bg-white text-obsidian">
      <Header />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/product/:id" element={<ProductDetail />} />
          <Route path="/gallery" element={<Gallery />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/blog/:slug" element={<BlogPostDetail />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/profile" element={<UserProfile />} />
          <Route path="/payment-success" element={<PaymentSuccess />} />
          <Route path="/faqs" element={<InfoPage type="faqs" />} />
          <Route path="/shipping" element={<InfoPage type="shipping" />} />
          <Route path="/returns" element={<InfoPage type="returns" />} />
          <Route path="/size-guide" element={<InfoPage type="size-guide" />} />
          <Route path="/privacy" element={<InfoPage type="privacy" />} />
          <Route path="/terms" element={<InfoPage type="terms" />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedAdminRoute>
                <AdminDashboard />
              </ProtectedAdminRoute>
            }
          />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <AppContent />
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
