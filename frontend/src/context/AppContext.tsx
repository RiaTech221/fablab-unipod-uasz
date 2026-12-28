import React, { createContext, useContext, useEffect, useState } from 'react';
import { apiRequest, getToken, setToken } from '../api/client';
import type { AppView, CartItem, User } from '../types';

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
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [view, setView] = useState<AppView>('catalog');
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('fablearn_cart') || '[]');
    } catch {
      return [];
    }
  });
  const [cartOpen, setCartOpen] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);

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
      return;
    }
    try {
      const data = await apiRequest<{ user: User }>('/api/auth/me');
      setUser(data.user);
    } catch {
      setToken(null);
      setUser(null);
    }
  };

  useEffect(() => {
    refreshMe();
  }, []);

  useEffect(() => {
    localStorage.setItem('fablearn_cart', JSON.stringify(cart));
  }, [cart]);

  const loginSuccess = (token: string, loggedUser: User) => {
    setToken(token);
    setUser(loggedUser);
    showToast(`Bienvenue ${loggedUser.name} !`);
    if (loggedUser.role === 'admin') setView('admin');
    else if (loggedUser.role === 'trainer') setView('trainer');
    else setView('my-courses');
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    setView('catalog');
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
