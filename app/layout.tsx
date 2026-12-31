import type { Metadata } from 'next';
import React from 'react';
import Footer from './components/Footer';
import Header from './components/Header';
import './components/styles/globals.scss';
import './components/styles/ordersAdmin.scss';
import { inter } from './fonts';
import { StoreProvider } from './providers/StoreProvider';

export const metadata: Metadata = {
    title: 'BookStore | Online Bookstore',
    description: 'Browse books, manage your cart, and place orders online.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="en">
            <body className={inter.className}>
                <StoreProvider>
                    <Header />
                    {children}
                    <Footer />
                </StoreProvider>
            </body>
        </html>
    );
}
