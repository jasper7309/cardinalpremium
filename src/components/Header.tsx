import { useState, useEffect, useRef, useMemo } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, Search, User, ShoppingBag, LogOut, Package, ArrowRight } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { getAllProducts } from '../services/products';
import { getProductDisplayImages } from '../utils/product';
import { Product } from '../types/product';
import AuthModal from './AuthModal';

const DESKTOP_LINKS = [
  { label: 'New Arrivals', to: '/shop?sort=newest', match: (pathname: string, search: string) => pathname === '/shop' && search.includes('sort=newest') },
  { label: 'Underwear', to: '/shop?category=Boxers', match: (pathname: string, search: string) => pathname === '/shop' && search.includes('category=Boxers') },
  { label: 'Essentials', to: '/shop', match: (pathname: string, search: string) => pathname === '/shop' && !search.includes('category=Boxers') && !search.includes('sort=newest') },
  { label: 'Collections', to: '/#collections', match: () => false },
];

export default function Header() {
  const location = useLocation();
  const navigate = useNavigate();
  const { itemCount } = useCart();
  const { user, signOut } = useAuth();

  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [catalogProducts, setCatalogProducts] = useState<Product[]>([]);
  const [catalogLoaded, setCatalogLoaded] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showUserDropdown, setShowUserDropdown] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const isHomePage = location.pathname === '/';
  const useLightText = isHomePage && !isScrolled && !searchOpen && !mobileMenuOpen;

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
    setSearchOpen(false);
    setShowUserDropdown(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (searchOpen && !catalogLoaded) {
      getAllProducts()
        .then((data) => {
          setCatalogProducts(data);
          setCatalogLoaded(true);
        })
        .catch(() => setCatalogLoaded(true));
    }
    if (searchOpen) {
      const timer = setTimeout(() => searchInputRef.current?.focus(), 60);
      return () => clearTimeout(timer);
    }
  }, [searchOpen, catalogLoaded]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowUserDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
        setSearchOpen(false);
        setShowUserDropdown(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return catalogProducts.slice(0, 4);
    return catalogProducts
      .filter(
        (product) =>
          product.name.toLowerCase().includes(q) ||
          product.category.toLowerCase().includes(q) ||
          product.fabric.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [searchQuery, catalogProducts]);

  const handleLinkClick = (to: string) => {
    setMobileMenuOpen(false);
    setShowUserDropdown(false);

    if (to === '/#collections') {
      if (location.pathname === '/') {
        const el = document.getElementById('collections');
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
          return;
        }
      } else {
        navigate('/');
        setTimeout(() => {
          document.getElementById('collections')?.scrollIntoView({ behavior: 'smooth' });
        }, 120);
        return;
      }
    }

    navigate(to);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setSearchOpen(false);
    navigate(q ? `/shop?q=${encodeURIComponent(q)}` : '/shop');
  };

  const handleLogout = async () => {
    await signOut();
    setShowUserDropdown(false);
    setMobileMenuOpen(false);
    navigate('/');
  };

  const navLinkClass = (active: boolean) =>
    `relative text-[11px] font-medium uppercase tracking-[0.16em] whitespace-nowrap py-1 transition-colors duration-200 ${
      useLightText
        ? active
          ? 'text-white'
          : 'text-ivory/80 hover:text-white'
        : active
        ? 'text-obsidian'
        : 'text-obsidian/70 hover:text-obsidian'
    }`;

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          useLightText
            ? 'bg-transparent border-b border-white/10'
            : 'bg-white/95 backdrop-blur-md border-b border-obsidian/10'
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
          <div className="h-[72px] grid grid-cols-[1fr_auto_1fr] items-center gap-4">
            {/* Left: Desktop Nav / Mobile Menu Trigger */}
            <div className="flex items-center">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className={`lg:hidden p-2 -ml-2 transition-colors ${
                  useLightText ? 'text-white hover:text-ivory' : 'text-obsidian hover:text-espresso'
                }`}
                aria-label="Open navigation menu"
                aria-expanded={mobileMenuOpen}
              >
                <Menu className="w-5 h-5" strokeWidth={1.5} />
              </button>

              <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-7 xl:gap-8">
                {DESKTOP_LINKS.map((link) => {
                  const active = link.match(location.pathname, location.search);
                  return (
                    <button
                      key={link.label}
                      type="button"
                      onClick={() => handleLinkClick(link.to)}
                      className={navLinkClass(active)}
                    >
                      {link.label}
                      {active && (
                        <span
                          className={`absolute left-0 right-0 -bottom-0.5 h-px ${
                            useLightText ? 'bg-white' : 'bg-obsidian'
                          }`}
                        />
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Center: Wordmark */}
            <Link
              to="/"
              className={`text-center whitespace-nowrap transition-colors duration-200 ${
                useLightText ? 'text-white' : 'text-obsidian'
              }`}
              aria-label="Cardinal Premiums Home"
            >
              <span className="font-display text-[15px] sm:text-xl lg:text-[22px] font-medium tracking-[0.16em] sm:tracking-[0.22em] uppercase">
                Cardinal Premiums
              </span>
            </Link>

            {/* Right: Actions */}
            <div className="flex items-center justify-end gap-1 sm:gap-2 lg:gap-4">
              <button
                type="button"
                onClick={() => setSearchOpen((prev) => !prev)}
                className={`p-2 transition-colors duration-200 ${
                  useLightText
                    ? 'text-ivory/90 hover:text-white'
                    : 'text-obsidian/80 hover:text-obsidian'
                }`}
                aria-label={searchOpen ? 'Close search' : 'Search products'}
                aria-expanded={searchOpen}
              >
                {searchOpen ? (
                  <X className="w-[18px] h-[18px]" strokeWidth={1.5} />
                ) : (
                  <Search className="w-[18px] h-[18px]" strokeWidth={1.5} />
                )}
              </button>

              {user ? (
                <div className="hidden sm:block relative" ref={dropdownRef}>
                  <button
                    type="button"
                    onClick={() => setShowUserDropdown((prev) => !prev)}
                    className={`p-2 transition-colors duration-200 ${
                      useLightText
                        ? 'text-ivory/90 hover:text-white'
                        : 'text-obsidian/80 hover:text-obsidian'
                    }`}
                    aria-label="Account menu"
                    aria-expanded={showUserDropdown}
                  >
                    <User className="w-[18px] h-[18px]" strokeWidth={1.5} />
                  </button>

                  {showUserDropdown && (
                    <div className="absolute right-0 mt-3 w-60 bg-white border border-obsidian/15 shadow-sm py-2 z-50">
                      <div className="px-4 py-3 border-b border-ivory">
                        <p className="text-[10px] uppercase tracking-[0.14em] text-stone mb-1">Signed in</p>
                        <p className="text-xs font-medium text-obsidian truncate">{user.email}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleLinkClick('/profile')}
                        className="w-full flex items-center gap-3 px-4 py-2.5 text-xs uppercase tracking-[0.12em] text-obsidian hover:bg-soft transition-colors"
                      >
                        <User className="w-3.5 h-3.5" strokeWidth={1.5} />
                        My Account
                      </button>
                      <button
                        type="button"
                        onClick={() => handleLinkClick('/profile')}
                        className="w-full flex items-center gap-3 px-4 py-2.5 text-xs uppercase tracking-[0.12em] text-obsidian hover:bg-soft transition-colors"
                      >
                        <Package className="w-3.5 h-3.5" strokeWidth={1.5} />
                        Order History
                      </button>
                      <div className="border-t border-ivory mt-1 pt-1">
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="w-full flex items-center gap-3 px-4 py-2.5 text-xs uppercase tracking-[0.12em] text-espresso hover:bg-soft transition-colors"
                        >
                          <LogOut className="w-3.5 h-3.5" strokeWidth={1.5} />
                          Sign Out
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowAuthModal(true)}
                  className={`hidden sm:inline-flex p-2 transition-colors duration-200 ${
                    useLightText
                      ? 'text-ivory/90 hover:text-white'
                      : 'text-obsidian/80 hover:text-obsidian'
                  }`}
                  aria-label="Sign in"
                >
                  <User className="w-[18px] h-[18px]" strokeWidth={1.5} />
                </button>
              )}

              <Link
                to="/cart"
                className={`relative inline-flex items-center gap-1.5 p-2 -mr-2 transition-colors duration-200 ${
                  useLightText
                    ? 'text-ivory/90 hover:text-white'
                    : 'text-obsidian/80 hover:text-obsidian'
                }`}
                aria-label={`Shopping bag with ${itemCount} ${itemCount === 1 ? 'item' : 'items'}`}
              >
                <ShoppingBag className="w-[18px] h-[18px]" strokeWidth={1.5} />
                <span className="text-[11px] font-medium tabular-nums">
                  ({itemCount})
                </span>
              </Link>
            </div>
          </div>
        </div>

        {/* Slide-down Search Panel */}
        {searchOpen && (
          <div className="bg-white border-t border-obsidian/10 shadow-sm animate-fadeIn">
            <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-8">
              <form onSubmit={handleSearchSubmit} className="max-w-3xl mx-auto">
                <div className="flex items-center gap-3 border-b border-obsidian pb-3">
                  <Search className="w-4 h-4 text-stone flex-shrink-0" strokeWidth={1.5} />
                  <label htmlFor="header-search-input" className="sr-only">
                    Search products
                  </label>
                  <input
                    ref={searchInputRef}
                    id="header-search-input"
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search boxers, vests, cotton essentials..."
                    className="w-full bg-transparent text-sm sm:text-base text-obsidian placeholder:text-stone/70 focus:outline-none"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="text-[11px] uppercase tracking-[0.14em] text-stone hover:text-obsidian"
                    >
                      Clear
                    </button>
                  )}
                  <button
                    type="submit"
                    className="text-[11px] font-medium uppercase tracking-[0.16em] text-obsidian hover:text-espresso whitespace-nowrap"
                  >
                    Search
                  </button>
                </div>
              </form>

              {catalogLoaded && (
                <div className="max-w-5xl mx-auto mt-8">
                  <div className="flex items-center justify-between mb-4">
                    <p className="label-uppercase text-stone">
                      {searchQuery.trim()
                        ? `${searchResults.length} ${searchResults.length === 1 ? 'result' : 'results'}`
                        : 'Suggested Essentials'}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSearchOpen(false);
                        navigate('/shop');
                      }}
                      className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.14em] text-obsidian hover:text-espresso transition-colors"
                    >
                      View All
                      <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                    </button>
                  </div>

                  {searchResults.length > 0 ? (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 sm:gap-6">
                      {searchResults.map((product) => {
                        const display = getProductDisplayImages(product, 500);
                        return (
                          <Link
                            key={product.id}
                            to={`/product/${product.id}`}
                            onClick={() => setSearchOpen(false)}
                            className="group"
                          >
                            <div className="aspect-[3/4] bg-soft overflow-hidden mb-2.5">
                              <img
                                src={display.leadUrl}
                                alt={product.name}
                                className={`w-full h-full group-hover:scale-[1.03] transition-transform duration-500 ${
                                  display.leadIsOnModel
                                    ? 'object-cover object-top'
                                    : 'object-contain bg-white p-3'
                                }`}
                                loading="lazy"
                              />
                            </div>
                            <p className="text-xs font-medium text-obsidian line-clamp-1 group-hover:text-espresso transition-colors">
                              {product.name}
                            </p>
                            <p className="text-xs text-stone mt-0.5 tabular-nums">{product.price}</p>
                          </Link>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-sm text-stone py-6 text-center">
                      No products matched "{searchQuery}".
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-[60] lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <div
            className="absolute inset-0 bg-obsidian/50 backdrop-blur-[2px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative h-full w-full max-w-sm bg-white flex flex-col justify-between p-6 overflow-y-auto animate-fadeIn">
            <div>
              <div className="flex items-center justify-between pb-6 border-b border-ivory">
                <span className="font-display text-lg tracking-[0.2em] uppercase text-obsidian">
                  Cardinal Premiums
                </span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-2 -mr-2 text-obsidian hover:text-espresso"
                  aria-label="Close navigation menu"
                >
                  <X className="w-5 h-5" strokeWidth={1.5} />
                </button>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const q = searchQuery.trim();
                  setMobileMenuOpen(false);
                  navigate(q ? `/shop?q=${encodeURIComponent(q)}` : '/shop');
                }}
                className="mt-6 mb-8 flex items-center gap-2 border-b border-obsidian/30 pb-2.5"
              >
                <Search className="w-4 h-4 text-stone flex-shrink-0" strokeWidth={1.5} />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search essentials..."
                  className="w-full text-sm text-obsidian placeholder:text-stone/70 bg-transparent focus:outline-none"
                />
              </form>

              <nav className="flex flex-col space-y-1">
                {[
                  { label: 'New Arrivals', to: '/shop?sort=newest' },
                  { label: 'Underwear', to: '/shop?category=Boxers' },
                  { label: 'Essentials', to: '/shop' },
                  { label: 'Collections', to: '/#collections' },
                  { label: 'Lookbook & Gallery', to: '/gallery' },
                  { label: 'Journal', to: '/blog' },
                  { label: 'Contact', to: '/contact' },
                ].map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => handleLinkClick(item.to)}
                    className="flex items-center justify-between py-3.5 text-left text-xs font-medium uppercase tracking-[0.16em] text-obsidian border-b border-ivory hover:text-espresso transition-colors"
                  >
                    <span>{item.label}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-stone" strokeWidth={1.5} />
                  </button>
                ))}
              </nav>
            </div>

            <div className="pt-8 mt-8 space-y-3">
              <Link
                to="/cart"
                onClick={() => setMobileMenuOpen(false)}
                className="btn-primary w-full"
              >
                <ShoppingBag className="w-4 h-4" strokeWidth={1.5} />
                Shopping Bag ({itemCount})
              </Link>

              {user ? (
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => handleLinkClick('/profile')}
                    className="btn-secondary w-full px-4"
                  >
                    Account
                  </button>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="btn-secondary w-full px-4"
                  >
                    Sign Out
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setShowAuthModal(true);
                  }}
                  className="btn-secondary w-full"
                >
                  <User className="w-4 h-4" strokeWidth={1.5} />
                  Sign In / Register
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onSuccess={() => setShowAuthModal(false)}
        initialMode="login"
      />
    </>
  );
}
