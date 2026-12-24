import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Package, Edit2, Save, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { getUserOrders, getUserProfile, updateUserProfile } from '../services/orders';
import { OrderWithItems, UserProfile as UserProfileType } from '../types/order';
import { formatNaira, optimizeCloudinaryUrl } from '../utils/product';
import AuthModal from '../components/AuthModal';

export default function UserProfile() {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const [profile, setProfile] = useState<UserProfileType | null>(null);
  const [orders, setOrders] = useState<OrderWithItems[]>([]);
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [editedProfile, setEditedProfile] = useState<Partial<UserProfileType>>({});
  const [saving, setSaving] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);

  const loadUserData = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const [profileData, ordersData] = await Promise.all([
        getUserProfile(user.id),
        getUserOrders(user.id),
      ]);
      setProfile(profileData);
      setOrders(ordersData);
      if (profileData) {
        setEditedProfile({
          full_name: profileData.full_name,
          phone: profileData.phone,
          shipping_address: profileData.shipping_address,
        });
      }
    } catch (error) {
      console.error('Error loading user data:', error);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      loadUserData();
    } else {
      setLoading(false);
    }
  }, [user, loadUserData]);

  const handleSaveProfile = async () => {
    if (!user || !editedProfile) return;
    setSaving(true);
    try {
      const updated = await updateUserProfile(user.id, editedProfile);
      if (updated) {
        setProfile(updated);
        setEditMode(false);
      }
    } catch (error) {
      console.error('Error saving profile:', error);
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await signOut();
    navigate('/');
  };

  const statusBadgeClass = (status: string) => {
    switch (status) {
      case 'delivered':
      case 'success':
        return 'border-espresso text-espresso bg-ivory/60';
      case 'processing':
      case 'shipped':
        return 'border-obsidian text-obsidian bg-soft';
      case 'cancelled':
      case 'failed':
        return 'border-red-300 text-red-800 bg-red-50';
      default:
        return 'border-stone/40 text-stone bg-white';
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-white pt-32 pb-24 px-5">
        <div className="max-w-md mx-auto text-center space-y-5">
          <p className="label-uppercase text-stone">Account</p>
          <h1 className="font-display text-4xl font-medium text-obsidian">My Account</h1>
          <p className="text-sm text-stone">Sign in to manage your details and view order history.</p>
          <div className="pt-3">
            <button type="button" onClick={() => setShowAuthModal(true)} className="btn-primary">
              Sign In / Register
            </button>
          </div>
        </div>
        <AuthModal
          isOpen={showAuthModal}
          onClose={() => setShowAuthModal(false)}
          onSuccess={() => setShowAuthModal(false)}
          initialMode="login"
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white pt-24 sm:pt-28 pb-20 lg:pb-28">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
        <header className="py-10 sm:py-12 border-b border-ivory flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="label-uppercase text-stone mb-2">Account</p>
            <h1 className="font-display text-4xl sm:text-5xl font-medium text-obsidian">
              {profile?.full_name || 'My Account'}
            </h1>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="text-[11px] uppercase tracking-[0.16em] text-stone hover:text-obsidian border-b border-stone/40 hover:border-obsidian pb-0.5 self-start sm:self-auto transition-colors"
          >
            Sign Out
          </button>
        </header>

        {loading ? (
          <div className="py-16 grid lg:grid-cols-12 gap-12">
            <div className="lg:col-span-4 h-64 bg-soft animate-pulse" />
            <div className="lg:col-span-8 h-64 bg-soft animate-pulse" />
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            {/* Profile Details */}
            <aside className="lg:col-span-4 bg-soft p-6 sm:p-8 space-y-6">
              <div className="flex items-center justify-between border-b border-obsidian/10 pb-4">
                <h2 className="label-uppercase text-obsidian">Profile Details</h2>
                {!editMode && (
                  <button
                    type="button"
                    onClick={() => setEditMode(true)}
                    className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.12em] text-stone hover:text-obsidian"
                  >
                    <Edit2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                    Edit
                  </button>
                )}
              </div>

              {editMode ? (
                <div className="space-y-4">
                  <div>
                    <label htmlFor="profile-name" className="block text-xs font-medium text-obsidian mb-1.5">
                      Full Name
                    </label>
                    <input
                      id="profile-name"
                      type="text"
                      value={editedProfile.full_name || ''}
                      onChange={(e) => setEditedProfile({ ...editedProfile, full_name: e.target.value })}
                      className="input-editorial bg-white"
                    />
                  </div>
                  <div>
                    <label htmlFor="profile-phone" className="block text-xs font-medium text-obsidian mb-1.5">
                      Phone
                    </label>
                    <input
                      id="profile-phone"
                      type="tel"
                      value={editedProfile.phone || ''}
                      onChange={(e) => setEditedProfile({ ...editedProfile, phone: e.target.value })}
                      className="input-editorial bg-white"
                    />
                  </div>
                  <div>
                    <label htmlFor="profile-address" className="block text-xs font-medium text-obsidian mb-1.5">
                      Default Shipping Address
                    </label>
                    <textarea
                      id="profile-address"
                      rows={3}
                      value={editedProfile.shipping_address || ''}
                      onChange={(e) => setEditedProfile({ ...editedProfile, shipping_address: e.target.value })}
                      className="input-editorial bg-white resize-none"
                    />
                  </div>
                  <div className="flex gap-3 pt-2">
                    <button
                      type="button"
                      onClick={handleSaveProfile}
                      disabled={saving}
                      className="btn-primary flex-1 py-2.5"
                    >
                      <Save className="w-3.5 h-3.5" strokeWidth={1.5} />
                      {saving ? 'Saving...' : 'Save'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditMode(false)}
                      aria-label="Cancel editing"
                      className="btn-secondary py-2.5 px-4"
                    >
                      <X className="w-4 h-4" strokeWidth={1.5} />
                    </button>
                  </div>
                </div>
              ) : (
                <dl className="space-y-4 text-sm">
                  <div>
                    <dt className="text-[11px] uppercase tracking-[0.12em] text-stone mb-1">Email</dt>
                    <dd className="text-obsidian">{user.email}</dd>
                  </div>
                  {profile?.phone && (
                    <div>
                      <dt className="text-[11px] uppercase tracking-[0.12em] text-stone mb-1">Phone</dt>
                      <dd className="text-obsidian">{profile.phone}</dd>
                    </div>
                  )}
                  {profile?.shipping_address && (
                    <div>
                      <dt className="text-[11px] uppercase tracking-[0.12em] text-stone mb-1">Shipping Address</dt>
                      <dd className="text-obsidian leading-relaxed">{profile.shipping_address}</dd>
                    </div>
                  )}
                </dl>
              )}
            </aside>

            {/* Order History */}
            <section className="lg:col-span-8">
              <div className="flex items-center justify-between border-b border-ivory pb-4 mb-8">
                <h2 className="label-uppercase text-obsidian">Order History</h2>
                <span className="text-xs text-stone tabular-nums">
                  {orders.length} {orders.length === 1 ? 'order' : 'orders'}
                </span>
              </div>

              {orders.length === 0 ? (
                <div className="py-16 text-center bg-soft/60 px-6 space-y-4">
                  <Package className="w-8 h-8 text-stone/60 mx-auto" strokeWidth={1.25} />
                  <p className="font-display text-2xl text-obsidian">No orders yet.</p>
                  <p className="text-sm text-stone">Once you place an order, it will appear here.</p>
                  <div className="pt-2">
                    <Link to="/shop" className="btn-primary">
                      Start Shopping
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="divide-y divide-ivory border-t border-ivory">
                  {orders.map((order) => (
                    <article key={order.id} className="py-8 space-y-5">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <p className="text-sm font-medium text-obsidian tracking-wide tabular-nums">
                            {order.order_number}
                          </p>
                          <p className="text-xs text-stone mt-0.5">
                            {new Date(order.created_at).toLocaleDateString('en-US', {
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric',
                            })}
                          </p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <span className={`px-2.5 py-1 border text-[10px] uppercase tracking-[0.12em] font-medium ${statusBadgeClass(order.status)}`}>
                            {order.status}
                          </span>
                          <span className={`px-2.5 py-1 border text-[10px] uppercase tracking-[0.12em] font-medium ${statusBadgeClass(order.payment_status)}`}>
                            Payment: {order.payment_status}
                          </span>
                        </div>
                      </div>

                      <div className="space-y-3">
                        {order.items.map((item) => (
                          <div key={item.id} className="flex items-center gap-4">
                            <div className="w-16 aspect-[3/4] bg-soft flex-shrink-0 overflow-hidden">
                              <img
                                src={optimizeCloudinaryUrl(item.product_image_url, 240)}
                                alt={item.product_name}
                                className="w-full h-full object-cover object-top"
                              />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-obsidian truncate">{item.product_name}</p>
                              <p className="text-xs text-stone mt-0.5">
                                Size: {item.size} · Qty: {item.quantity}
                              </p>
                            </div>
                            <p className="text-sm text-obsidian tabular-nums whitespace-nowrap">
                              {item.product_price}
                            </p>
                          </div>
                        ))}
                      </div>

                      <div className="flex justify-between items-center pt-4 border-t border-ivory/70">
                        <span className="label-uppercase text-stone">Order Total</span>
                        <span className="text-base font-medium text-obsidian tabular-nums">
                          {formatNaira(order.total)}
                        </span>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
