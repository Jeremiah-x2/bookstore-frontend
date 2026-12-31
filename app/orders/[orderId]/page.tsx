'use client';

import { syne } from '@/app/fonts';
import { ApiError, ordersApi } from '@/app/lib/api';
import { formatDate, formatPrice } from '@/app/lib/format';
import type { Order } from '@/app/lib/types';
import { useStore } from '@/app/providers/StoreProvider';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';
import { toast } from 'react-toastify';

export default function OrderDetailPage({ params }: { params: { orderId: string } }) {
    const { user, authLoading } = useStore();
    const [order, setOrder] = useState<Order | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [cancelling, setCancelling] = useState(false);

    const loadOrder = useCallback(async () => {
        if (!user) {
            setLoading(false);
            return;
        }
        setLoading(true);
        setError(null);
        try {
            const res = await ordersApi.getById(params.orderId);
            setOrder(res.order);
        } catch (err) {
            setError(err instanceof ApiError ? err.message : 'Unable to load order details');
        } finally {
            setLoading(false);
        }
    }, [user, params.orderId]);

    useEffect(() => {
        if (!authLoading) {
            void loadOrder();
        }
    }, [authLoading, loadOrder]);

    async function handleCancel() {
        if (!order) {
            return;
        }
        setCancelling(true);
        try {
            const res = await ordersApi.cancel(order.id);
            setOrder(res.order);
            toast.success('Order cancelled');
        } catch (err) {
            toast.error(err instanceof ApiError ? err.message : 'Unable to cancel order');
        } finally {
            setCancelling(false);
        }
    }

    if (authLoading || (user && loading)) {
        return (
            <section className={`orders--page ${syne.className}`}>
                <Skeleton count={5} height={30} style={{ marginBottom: '0.75rem' }} />
            </section>
        );
    }

    if (!user) {
        return (
            <section className={`orders--page ${syne.className}`}>
                <div className="status--banner empty">
                    <p>Please log in to view order details.</p>
                    <Link href="/user/login">
                        <button className="primary--btn" style={{ marginTop: '1rem' }}>
                            Login
                        </button>
                    </Link>
                </div>
            </section>
        );
    }

    if (error || !order) {
        return (
            <section className={`orders--page ${syne.className}`}>
                <div className="status--banner error">
                    <p>{error || 'Order not found'}</p>
                    <Link href="/orders">
                        <button className="primary--btn secondary" style={{ marginTop: '0.75rem' }}>
                            Back to Orders
                        </button>
                    </Link>
                </div>
            </section>
        );
    }

    return (
        <section className={`orders--page ${syne.className}`}>
            <div style={{ marginBottom: '1rem' }}>
                <Link href="/orders">&larr; Back to Orders</Link>
            </div>
            <div className="order--card">
                <div className="order--card--header">
                    <div>
                        <h1 style={{ marginBottom: '0.25rem' }}>Order #{order.id.slice(0, 8)}</h1>
                        <p style={{ fontSize: '0.9rem', color: '#555' }}>
                            Placed on {formatDate(order.createdAt)}
                        </p>
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <span className={`badge--pill ${order.status}`}>{order.status}</span>
                        {order.payment && (
                            <span className={`badge--pill ${order.payment.status}`}>
                                Payment: {order.payment.status}
                            </span>
                        )}
                    </div>
                </div>

                <div className="order--items--preview">
                    {order.items.map((item) => (
                        <div
                            key={item.id}
                            style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                padding: '0.5rem 0',
                                borderBottom: '1px solid #eee',
                            }}
                        >
                            <div>
                                <strong>{item.titleSnapshot}</strong>
                                <p style={{ fontSize: '0.85rem', color: '#666' }}>
                                    {formatPrice(item.unitPrice)} &times; {item.quantity}
                                </p>
                            </div>
                            <strong>{formatPrice(item.subtotal)}</strong>
                        </div>
                    ))}
                </div>

                <div className="order--card--footer">
                    <div>
                        <p>Subtotal: {formatPrice(order.subtotal)}</p>
                        <strong>Total: {formatPrice(order.totalAmount)}</strong>
                    </div>
                    {order.status === 'pending' && (
                        <button
                            className="primary--btn danger"
                            onClick={handleCancel}
                            disabled={cancelling}
                        >
                            {cancelling ? 'Cancelling...' : 'Cancel Order'}
                        </button>
                    )}
                </div>
            </div>
        </section>
    );
}
