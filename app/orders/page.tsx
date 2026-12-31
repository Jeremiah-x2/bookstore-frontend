'use client';

import { syne } from '@/app/fonts';
import { ApiError, ordersApi } from '@/app/lib/api';
import { formatDate, formatPrice } from '@/app/lib/format';
import type { Order, OrderStatus, PaginationMeta } from '@/app/lib/types';
import { useStore } from '@/app/providers/StoreProvider';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';
import { toast } from 'react-toastify';

export default function OrdersPage() {
    const { user, authLoading } = useStore();
    const [orders, setOrders] = useState<Order[]>([]);
    const [pagination, setPagination] = useState<PaginationMeta | null>(null);
    const [statusFilter, setStatusFilter] = useState<OrderStatus | ''>('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [cancellingId, setCancellingId] = useState<string | null>(null);

    const loadOrders = useCallback(
        async (page = 1) => {
            if (!user) {
                setLoading(false);
                return;
            }
            setLoading(true);
            setError(null);
            try {
                const res = await ordersApi.listMine({
                    page,
                    limit: 10,
                    status: statusFilter || undefined,
                });
                setOrders(res.orders);
                setPagination(res.pagination);
            } catch (err) {
                setError(err instanceof ApiError ? err.message : 'Unable to load orders');
            } finally {
                setLoading(false);
            }
        },
        [user, statusFilter],
    );

    useEffect(() => {
        if (!authLoading) {
            void loadOrders(1);
        }
    }, [authLoading, loadOrders]);

    async function handleCancel(orderId: string) {
        setCancellingId(orderId);
        try {
            const { order: updated } = await ordersApi.cancel(orderId);
            setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
            toast.success('Order cancelled and stock restored');
        } catch (err) {
            toast.error(err instanceof ApiError ? err.message : 'Unable to cancel order');
        } finally {
            setCancellingId(null);
        }
    }

    if (authLoading || (user && loading)) {
        return (
            <section className={`orders--page ${syne.className}`}>
                <h1>My Orders</h1>
                <Skeleton count={3} height={110} style={{ marginBottom: '1rem' }} />
            </section>
        );
    }

    if (!user) {
        return (
            <section className={`orders--page ${syne.className}`}>
                <div className="status--banner empty">
                    <p>Please log in to view your order history.</p>
                    <Link href="/user/login">
                        <button className="primary--btn" style={{ marginTop: '1rem' }}>
                            Login
                        </button>
                    </Link>
                </div>
            </section>
        );
    }

    return (
        <section className={`orders--page ${syne.className}`}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem' }}>
                <h1 style={{ marginBottom: 0 }}>My Orders</h1>
                <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value as OrderStatus | '')}
                    style={{ padding: '0.5rem 0.75rem', border: '1.5px solid #3d3c3c', borderRadius: 6 }}
                >
                    <option value="">All Statuses</option>
                    <option value="pending">Pending</option>
                    <option value="paid">Paid</option>
                    <option value="processing">Processing</option>
                    <option value="shipped">Shipped</option>
                    <option value="delivered">Delivered</option>
                    <option value="cancelled">Cancelled</option>
                </select>
            </div>

            {error && (
                <div className="status--banner error">
                    <p>{error}</p>
                    <button className="primary--btn" onClick={() => void loadOrders(1)}>
                        Retry
                    </button>
                </div>
            )}

            {orders.length === 0 ? (
                <div className="status--banner empty">
                    <p>You have no orders{statusFilter ? ` with status "${statusFilter}"` : ''}.</p>
                    <Link href="/catalog">
                        <button className="primary--btn" style={{ marginTop: '1rem' }}>
                            Browse Catalog
                        </button>
                    </Link>
                </div>
            ) : (
                <div className="orders--list">
                    {orders.map((order) => (
                        <article className="order--card" key={order.id}>
                            <div className="order--card--header">
                                <div>
                                    <strong>Order #{order.id.slice(0, 8)}</strong>
                                    <p style={{ fontSize: '0.85rem', color: '#666' }}>
                                        Placed on {formatDate(order.createdAt)}
                                    </p>
                                </div>
                                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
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
                                        style={{ display: 'flex', justifyContent: 'space-between' }}
                                    >
                                        <span>
                                            {item.titleSnapshot} &times; {item.quantity}
                                        </span>
                                        <span>{formatPrice(item.subtotal)}</span>
                                    </div>
                                ))}
                            </div>

                            <div className="order--card--footer">
                                <strong>Total: {formatPrice(order.totalAmount)}</strong>
                                <div style={{ display: 'flex', gap: '0.65rem' }}>
                                    <Link href={`/orders/${order.id}`}>
                                        <button className="primary--btn secondary">Details</button>
                                    </Link>
                                    {order.status === 'pending' && (
                                        <button
                                            className="primary--btn danger"
                                            onClick={() => void handleCancel(order.id)}
                                            disabled={cancellingId === order.id}
                                        >
                                            {cancellingId === order.id ? 'Cancelling...' : 'Cancel Order'}
                                        </button>
                                    )}
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            )}

            {pagination && pagination.totalPages > 1 && (
                <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', marginTop: '1.5rem' }}>
                    <button
                        className="primary--btn secondary"
                        disabled={pagination.page <= 1}
                        onClick={() => void loadOrders(pagination.page - 1)}
                    >
                        Previous
                    </button>
                    <span style={{ alignSelf: 'center' }}>
                        Page {pagination.page} of {pagination.totalPages}
                    </span>
                    <button
                        className="primary--btn secondary"
                        disabled={pagination.page >= pagination.totalPages}
                        onClick={() => void loadOrders(pagination.page + 1)}
                    >
                        Next
                    </button>
                </div>
            )}
        </section>
    );
}
