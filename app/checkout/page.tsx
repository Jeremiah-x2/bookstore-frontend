'use client';

import OrderItem from '@/app/components/Order';
import '@/app/components/styles/checkout.scss';
import { syne } from '@/app/fonts';
import { ApiError, ordersApi } from '@/app/lib/api';
import { formatPrice } from '@/app/lib/format';
import { useStore } from '@/app/providers/StoreProvider';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';
import { toast } from 'react-toastify';

export default function CheckoutPage() {
    const router = useRouter();
    const { user, authLoading, cart, cartLoading, refreshCart, clearCart } = useStore();
    const [reviewOpen, setReviewOpen] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [checkoutError, setCheckoutError] = useState<string | null>(null);

    async function handlePlaceOrder() {
        setSubmitting(true);
        setCheckoutError(null);
        try {
            const { order } = await ordersApi.checkout();
            await refreshCart();
            toast.success('Order placed successfully');
            router.push(`/ordersuccessful?orderId=${encodeURIComponent(order.id)}`);
        } catch (err) {
            const message = err instanceof ApiError ? err.message : 'Unable to place order';
            setCheckoutError(message);
            toast.error(message);
            await refreshCart().catch(() => undefined);
        } finally {
            setSubmitting(false);
        }
    }

    async function handleClearCart() {
        try {
            await clearCart();
            toast.info('Cart cleared');
        } catch (err) {
            toast.error(err instanceof ApiError ? err.message : 'Unable to clear cart');
        }
    }

    if (authLoading || (user && cartLoading && !cart)) {
        return (
            <main className={`${syne.className} checkout--items`}>
                <OrderSkeleton />
            </main>
        );
    }

    if (!user) {
        return (
            <main className={`${syne.className} checkout--items`}>
                <div className="not--auth--cart">
                    <p>
                        You&apos;re currently not logged in. <br />
                        Log in to view your cart and place orders.
                    </p>
                    <Link href="/user/login">Login</Link>
                </div>
            </main>
        );
    }

    if (!cart || cart.items.length === 0) {
        return (
            <main className={`${syne.className} checkout--items`}>
                <div className="empty--cart">
                    <p>No items available in your cart</p>
                    <p>
                        Explore our catalog <Link href="/catalog">here</Link>
                    </p>
                </div>
            </main>
        );
    }

    return (
        <main className={`${syne.className} checkout--items`}>
            {reviewOpen && (
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.25 }}
                    className="payment--gateway"
                >
                    <button className="edit--cart" onClick={() => setReviewOpen(false)}>
                        Back to Cart
                    </button>
                    <div>
                        <div>
                            <p>Order Review</p>
                            <p>Confirm your items before placing the order</p>
                            {checkoutError && (
                                <div className="status--banner error">{checkoutError}</div>
                            )}
                            <div style={{ margin: '1rem 0' }}>
                                {cart.items.map((item) => (
                                    <p key={item.id} style={{ marginBottom: '0.35rem' }}>
                                        {item.title} x {item.quantity} —{' '}
                                        {formatPrice(item.lineTotal)}
                                    </p>
                                ))}
                                <p style={{ marginTop: '0.75rem', fontWeight: 700 }}>
                                    <span>Order Total:</span> {formatPrice(cart.subtotal)}
                                </p>
                                <p style={{ marginTop: '0.5rem', fontSize: '0.9rem', color: '#555' }}>
                                    Inventory is reserved atomically and a pending payment record is
                                    created until payment integration is completed.
                                </p>
                            </div>
                            <button onClick={handlePlaceOrder} disabled={submitting}>
                                {submitting ? 'Placing Order...' : 'Place Order'}
                            </button>
                        </div>
                    </div>
                </motion.div>
            )}

            {cart.items.map((item) => (
                <OrderItem item={item} key={item.id} />
            ))}

            <div className="checkout">
                <span className="total--price">Total Amount: {formatPrice(cart.subtotal)}</span>
                <div style={{ display: 'flex', gap: '0.75rem' }}>
                    <button className="primary--btn secondary" onClick={handleClearCart}>
                        Clear Cart
                    </button>
                    <button onClick={() => setReviewOpen(true)}>Review &amp; Checkout</button>
                </div>
            </div>
        </main>
    );
}

function OrderSkeleton() {
    return (
        <>
            {Array.from({ length: 3 }).map((_, index) => (
                <div className="order--skeleton" key={index}>
                    <div className="image">
                        <Skeleton height="100%" />
                    </div>
                    <div className="desc">
                        <p>
                            <Skeleton count={2} style={{ marginBottom: 8 }} />
                        </p>
                        <div className="amount">
                            <Skeleton />
                        </div>
                    </div>
                    <div className="price">
                        <p className="price">
                            <Skeleton count={3} />
                        </p>
                        <div className="delete">
                            <Skeleton height="100%" />
                        </div>
                    </div>
                </div>
            ))}
        </>
    );
}
