import React, { createContext, useContext, useEffect, useState } from 'react';
import { apiRequest, getToken, setToken } from '../api/client';
import type { AppView, CartItem, User } from '../types';
import { DEFAULT_SITE_CONTENT, mergeSiteContent, type SiteContent } from '../utils/siteContent';

const VALID_VIEWS: AppView[] = [
  'home',
  'catalog',
  'about',
  'designs',
  'machines',
  'forum',
  'contact',
  'auth',
  'my-courses',
  'trainer',
  'admin',
];

function getInitialView(): AppView {
  try {
    const hash = window.location.hash.replace(/^#\/?/, '') as AppView;
    if (VALID_VIEWS.includes(hash)) return hash;
    const saved = localStorage.getItem('fablearn_view') as AppView | null;
    if (saved && VALID_VIEWS.includes(saved)) return saved;
  } catch {
    // ignore in non-browser test env
  }
  return 'home';
}

function getInitialUser(): User | null {
  try {
    if (!getToken()) return null;
    const raw = localStorage.getItem('fablearn_user');
    return raw ? (JSON.parse(raw) as User) : null;
  } catch {
    return null;
  }
}

interface Toast {
  id: number;
  message: string;
  type: 'ok' | 'err';
}

interface AppContextValue {
  user: User | null;
  view: AppView;
  setView: (v: AppView) => void;
  cart: CartItem[];
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  addToCart: (item: CartItem) => void;
  removeFromCart: (kind: 'course' | 'design', id: number) => void;
  clearCart: () => void;
  toasts: Toast[];
  showToast: (message: string, type?: 'ok' | 'err') => void;
  loginSuccess: (token: string, user: User) => void;
  logout: () => void;
  refreshMe: () => Promise<void>;
  siteContent: SiteContent;
  setSiteContent: (next: SiteContent) => void;
  refreshSiteContent: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(getInitialUser);
  const [view, setViewState] = useState<AppView>(getInitialView);
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('fablearn_cart') || '[]');
    } catch {
      return [];
    }
  });
  const [cartOpen, setCartOpen] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [siteContent, setSiteContentState] = useState<SiteContent>(DEFAULT_SITE_CONTENT);

  const setSiteContent = (next: SiteContent) => {
    setSiteContentState(mergeSiteContent(next));
  };

  const refreshSiteContent = async () => {
    try {
      const data = await apiRequest<Partial<SiteContent>>('/api/site/content');
      setSiteContentState(mergeSiteContent(data));
    } catch {
      // keep defaults offline
    }
  };

  const setView = (v: AppView) => {
    setViewState(v);
    try {
      localStorage.setItem('fablearn_view', v);
      if (window.location.hash !== `#/${v}`) {
        window.history.replaceState(null, '', `#/${v}`);
      }
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash.replace(/^#\/?/, '') as AppView;
      if (VALID_VIEWS.includes(hash)) {
        setViewState(hash);
        localStorage.setItem('fablearn_view', hash);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const showToast = (message: string, type: 'ok' | 'err' = 'ok') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  };

  const refreshMe = async () => {
    if (!getToken()) {
      setUser(null);
      localStorage.removeItem('fablearn_user');
      return;
    }
    try {
      const data = await apiRequest<{ user: User }>('/api/auth/me');
      setUser(data.user);
      localStorage.setItem('fablearn_user', JSON.stringify(data.user));
    } catch {
      setToken(null);
      setUser(null);
      localStorage.removeItem('fablearn_user');
    }
  };

  useEffect(() => {
    refreshMe();
    refreshSiteContent();
  }, []);

  useEffect(() => {
    const protectedViews: AppView[] = ['admin', 'trainer', 'my-courses'];
    if (protectedViews.includes(view) && !getToken()) {
      setView('auth');
    }
  }, [view, user]);

  useEffect(() => {
    localStorage.setItem('fablearn_cart', JSON.stringify(cart));
  }, [cart]);

  const loginSuccess = (token: string, loggedUser: User) => {
    setToken(token);
    setUser(loggedUser);
    localStorage.setItem('fablearn_user', JSON.stringify(loggedUser));
    showToast(`Bienvenue ${loggedUser.name} !`);
    if (loggedUser.role === 'admin') setView('admin');
    else if (loggedUser.role === 'trainer') setView('trainer');
    else setView('my-courses');
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('fablearn_user');
    setView('auth');
    showToast('Déconnexion effectuée.');
  };

  const addToCart = (item: CartItem) => {
    setCart((prev) => {
      if (prev.some((x) => x.kind === item.kind && x.id === item.id)) {
        showToast('Déjà dans votre panier.');
        return prev;
      }
      showToast(`« ${item.title} » ajouté au panier.`);
      return [...prev, item];
    });
  };

  const removeFromCart = (kind: 'course' | 'design', id: number) => {
    setCart((prev) => prev.filter((x) => !(x.kind === kind && x.id === id)));
  };

  const clearCart = () => setCart([]);

  return (
    <AppContext.Provider
      value={{
        user,
        view,
        setView,
        cart,
        cartOpen,
        setCartOpen,
        addToCart,
        removeFromCart,
        clearCart,
        toasts,
        showToast,
        loginSuccess,
        logout,
        refreshMe,
        siteContent,
        setSiteContent,
        refreshSiteContent,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
