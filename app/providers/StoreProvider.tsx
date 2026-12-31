'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { ApiError, authApi, cartApi } from '../lib/api';
import type { Cart, PublicUser } from '../lib/types';

interface StoreContextValue {
    user: PublicUser | null;
    authLoading: boolean;
    cart: Cart | null;
    cartLoading: boolean;
    refreshAuth: () => Promise<PublicUser | null>;
    refreshCart: () => Promise<Cart | null>;
    login: (input: { email: string; password: string }) => Promise<PublicUser>;
    register: (input: { name: string; email: string; password: string }) => Promise<PublicUser>;
    logout: () => Promise<void>;
    addToCart: (bookId: string, quantity?: number) => Promise<Cart>;
    updateCartItem: (bookId: string, quantity: number) => Promise<Cart>;
    removeCartItem: (bookId: string) => Promise<Cart>;
    clearCart: () => Promise<Cart>;
    getBookCartQuantity: (bookId: string) => number;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<PublicUser | null>(null);
    const [authLoading, setAuthLoading] = useState(true);
    const [cart, setCart] = useState<Cart | null>(null);
    const [cartLoading, setCartLoading] = useState(false);

    const refreshCart = useCallback(async (): Promise<Cart | null> => {
        setCartLoading(true);
        try {
            const { cart: nextCart } = await cartApi.get();
            setCart(nextCart);
            return nextCart;
        } catch (err) {
            if (err instanceof ApiError && err.status === 401) {
                setCart(null);
                return null;
            }
            throw err;
        } finally {
            setCartLoading(false);
        }
    }, []);

    const refreshAuth = useCallback(async (): Promise<PublicUser | null> => {
        setAuthLoading(true);
        try {
            const { user: currentUser } = await authApi.me();
            setUser(currentUser);
            try {
                await refreshCart();
            } catch {
                // Cart failure should not block auth hydration
            }
            return currentUser;
        } catch {
            setUser(null);
            setCart(null);
            return null;
        } finally {
            setAuthLoading(false);
        }
    }, [refreshCart]);

    useEffect(() => {
        void refreshAuth();
    }, [refreshAuth]);

    const login = useCallback(
        async (input: { email: string; password: string }): Promise<PublicUser> => {
            const { user: loggedInUser } = await authApi.login(input);
            setUser(loggedInUser);
            try {
                await refreshCart();
            } catch {
                // Ignore secondary cart fetch error during login
            }
            return loggedInUser;
        },
        [refreshCart],
    );

    const register = useCallback(
        async (input: { name: string; email: string; password: string }): Promise<PublicUser> => {
            const { user: registeredUser } = await authApi.register(input);
            setUser(registeredUser);
            try {
                await refreshCart();
            } catch {
                // Ignore secondary cart fetch error during signup
            }
            return registeredUser;
        },
        [refreshCart],
    );

    const logout = useCallback(async (): Promise<void> => {
        try {
            await authApi.logout();
        } finally {
            setUser(null);
            setCart(null);
        }
    }, []);

    const addToCart = useCallback(async (bookId: string, quantity = 1): Promise<Cart> => {
        const { cart: nextCart } = await cartApi.addItem(bookId, quantity);
        setCart(nextCart);
        return nextCart;
    }, []);

    const updateCartItem = useCallback(async (bookId: string, quantity: number): Promise<Cart> => {
        const { cart: nextCart } = await cartApi.updateItem(bookId, quantity);
        setCart(nextCart);
        return nextCart;
    }, []);

    const removeCartItem = useCallback(async (bookId: string): Promise<Cart> => {
        const { cart: nextCart } = await cartApi.removeItem(bookId);
        setCart(nextCart);
        return nextCart;
    }, []);

    const clearCart = useCallback(async (): Promise<Cart> => {
        const { cart: nextCart } = await cartApi.clear();
        setCart(nextCart);
        return nextCart;
    }, []);

    const getBookCartQuantity = useCallback(
        (bookId: string): number => {
            if (!cart) {
                return 0;
            }
            return cart.items.find((item) => item.bookId === bookId)?.quantity ?? 0;
        },
        [cart],
    );

    return (
        <StoreContext.Provider
            value={{
                user,
                authLoading,
                cart,
                cartLoading,
                refreshAuth,
                refreshCart,
                login,
                register,
                logout,
                addToCart,
                updateCartItem,
                removeCartItem,
                clearCart,
                getBookCartQuantity,
            }}
        >
            {children}
            <ToastContainer position="bottom-right" autoClose={3000} />
        </StoreContext.Provider>
    );
}

export function useStore(): StoreContextValue {
    const context = useContext(StoreContext);
    if (!context) {
        throw new Error('useStore must be used within StoreProvider');
    }
    return context;
}
