'use client';

import { syne } from '@/app/fonts';
import { ApiError, booksApi, ordersApi } from '@/app/lib/api';
import { formatDate, formatPrice } from '@/app/lib/format';
import type { Book, BookMutationInput, Order } from '@/app/lib/types';
import { useStore } from '@/app/providers/StoreProvider';
import Link from 'next/link';
import React, { useCallback, useEffect, useState } from 'react';
import { toast } from 'react-toastify';

interface BookFormState {
    title: string;
    author: string;
    genre: string;
    isbn: string;
    publisher: string;
    publicationDate: string;
    language: string;
    priceDollars: string;
    stockQuantity: string;
    imageUrl: string;
    description: string;
}

const INITIAL_BOOK_FORM: BookFormState = {
    title: '',
    author: '',
    genre: '',
    isbn: '',
    publisher: '',
    publicationDate: '',
    language: 'English',
    priceDollars: '',
    stockQuantity: '0',
    imageUrl: '',
    description: '',
};

export default function AdminDashboardPage() {
    const { user, authLoading } = useStore();
    const [activeTab, setActiveTab] = useState<'books' | 'orders'>('books');

    const [books, setBooks] = useState<Book[]>([]);
    const [orders, setOrders] = useState<Order[]>([]);
    const [loadingData, setLoadingData] = useState(false);
    const [dataError, setDataError] = useState<string | null>(null);

    const [editingBookId, setEditingBookId] = useState<string | null>(null);
    const [form, setForm] = useState<BookFormState>(INITIAL_BOOK_FORM);
    const [savingBook, setSavingBook] = useState(false);

    const loadAdminData = useCallback(async () => {
        if (!user || user.role !== 'admin') {
            return;
        }
        setLoadingData(true);
        setDataError(null);
        try {
            const [booksRes, ordersRes] = await Promise.all([
                booksApi.list({ limit: 50, sortBy: 'createdAt', sortOrder: 'desc' }),
                ordersApi.listAll({ limit: 50 }),
            ]);
            setBooks(booksRes.books);
            setOrders(ordersRes.orders);
        } catch (err) {
            setDataError(err instanceof ApiError ? err.message : 'Unable to load admin data');
        } finally {
            setLoadingData(false);
        }
    }, [user]);

    useEffect(() => {
        if (!authLoading && user?.role === 'admin') {
            void loadAdminData();
        }
    }, [authLoading, user, loadAdminData]);

    function handleEditBook(book: Book) {
        setEditingBookId(book.id);
        setForm({
            title: book.title,
            author: book.author,
            genre: book.genre,
            isbn: book.isbn ?? '',
            publisher: book.publisher ?? '',
            publicationDate: book.publicationDate ?? '',
            language: book.language,
            priceDollars: (book.price / 100).toFixed(2),
            stockQuantity: String(book.stockQuantity),
            imageUrl: book.imageUrl ?? '',
            description: book.description,
        });
    }

    function resetForm() {
        setEditingBookId(null);
        setForm(INITIAL_BOOK_FORM);
    }

    async function handleSaveBook(e: React.FormEvent) {
        e.preventDefault();
        const priceNum = Number(form.priceDollars);
        const stockNum = Number(form.stockQuantity);

        if (Number.isNaN(priceNum) || priceNum < 0) {
            toast.error('Please enter a valid non-negative price');
            return;
        }
        if (!Number.isInteger(stockNum) || stockNum < 0) {
            toast.error('Stock quantity must be a non-negative integer');
            return;
        }

        const payload: BookMutationInput = {
            title: form.title.trim(),
            author: form.author.trim(),
            genre: form.genre.trim(),
            isbn: form.isbn.trim() || null,
            publisher: form.publisher.trim() || null,
            publicationDate: form.publicationDate.trim() || null,
            language: form.language.trim() || 'English',
            price: Math.round(priceNum * 100),
            stockQuantity: stockNum,
            imageUrl: form.imageUrl.trim() || null,
            description: form.description.trim(),
        };

        setSavingBook(true);
        try {
            if (editingBookId) {
                const { book: updated } = await booksApi.update(editingBookId, payload);
                setBooks((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
                toast.success('Book updated');
            } else {
                const { book: created } = await booksApi.create(payload);
                setBooks((prev) => [created, ...prev]);
                toast.success('Book created');
            }
            resetForm();
        } catch (err) {
            toast.error(err instanceof ApiError ? err.message : 'Unable to save book');
        } finally {
            setSavingBook(false);
        }
    }

    async function handleDeleteBook(bookId: string, title: string) {
        try {
            await booksApi.remove(bookId);
            setBooks((prev) => prev.filter((b) => b.id !== bookId));
            if (editingBookId === bookId) {
                resetForm();
            }
            toast.success(`Deleted "${title}"`);
        } catch (err) {
            toast.error(err instanceof ApiError ? err.message : 'Unable to delete book');
        }
    }

    async function handleOrderStatusChange(
        orderId: string,
        status: 'processing' | 'shipped' | 'delivered' | 'cancelled',
    ) {
        try {
            const { order: updated } = await ordersApi.updateStatus(orderId, status);
            setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
            toast.success(`Order marked as ${status}`);
        } catch (err) {
            toast.error(err instanceof ApiError ? err.message : 'Unable to update order status');
        }
    }

    if (authLoading) {
        return (
            <section className={`admin--page ${syne.className}`}>
                <p>Checking permissions...</p>
            </section>
        );
    }

    if (!user) {
        return (
            <section className={`admin--page ${syne.className}`}>
                <div className="status--banner empty">
                    <p>Please log in with an administrator account.</p>
                    <Link href="/user/login">
                        <button className="primary--btn" style={{ marginTop: '1rem' }}>
                            Login
                        </button>
                    </Link>
                </div>
            </section>
        );
    }

    if (user.role !== 'admin') {
        return (
            <section className={`admin--page ${syne.className}`}>
                <div className="status--banner error">
                    <p>Access denied. Administrator role is required.</p>
                    <Link href="/">
                        <button className="primary--btn secondary" style={{ marginTop: '1rem' }}>
                            Return Home
                        </button>
                    </Link>
                </div>
            </section>
        );
    }

    return (
        <section className={`admin--page ${syne.className}`}>
            <h1>Admin Dashboard</h1>

            <div className="admin--tabs">
                <button
                    className={`primary--btn ${activeTab === 'books' ? '' : 'secondary'}`}
                    onClick={() => setActiveTab('books')}
                >
                    Catalog ({books.length})
                </button>
                <button
                    className={`primary--btn ${activeTab === 'orders' ? '' : 'secondary'}`}
                    onClick={() => setActiveTab('orders')}
                >
                    Orders ({orders.length})
                </button>
            </div>

            {dataError && (
                <div className="status--banner error">
                    <p>{dataError}</p>
                    <button className="primary--btn" onClick={() => void loadAdminData()}>
                        Retry
                    </button>
                </div>
            )}

            {activeTab === 'books' ? (
                <div className="admin--grid">
                    <form className="admin--panel" onSubmit={handleSaveBook}>
                        <h2 style={{ marginBottom: '1rem' }}>
                            {editingBookId ? 'Edit Book' : 'Add New Book'}
                        </h2>
                        <div className="form--group">
                            <label htmlFor="title">Title *</label>
                            <input
                                id="title"
                                value={form.title}
                                onChange={(e) => setForm({ ...form, title: e.target.value })}
                                required
                            />
                        </div>
                        <div className="form--group">
                            <label htmlFor="author">Author *</label>
                            <input
                                id="author"
                                value={form.author}
                                onChange={(e) => setForm({ ...form, author: e.target.value })}
                                required
                            />
                        </div>
                        <div className="form--row">
                            <div className="form--group">
                                <label htmlFor="priceDollars">Price (USD) *</label>
                                <input
                                    id="priceDollars"
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    value={form.priceDollars}
                                    onChange={(e) =>
                                        setForm({ ...form, priceDollars: e.target.value })
                                    }
                                    required
                                />
                            </div>
                            <div className="form--group">
                                <label htmlFor="stockQuantity">Stock *</label>
                                <input
                                    id="stockQuantity"
                                    type="number"
                                    min="0"
                                    value={form.stockQuantity}
                                    onChange={(e) =>
                                        setForm({ ...form, stockQuantity: e.target.value })
                                    }
                                    required
                                />
                            </div>
                        </div>
                        <div className="form--row">
                            <div className="form--group">
                                <label htmlFor="genre">Genre</label>
                                <input
                                    id="genre"
                                    value={form.genre}
                                    onChange={(e) => setForm({ ...form, genre: e.target.value })}
                                />
                            </div>
                            <div className="form--group">
                                <label htmlFor="language">Language</label>
                                <input
                                    id="language"
                                    value={form.language}
                                    onChange={(e) => setForm({ ...form, language: e.target.value })}
                                />
                            </div>
                        </div>
                        <div className="form--row">
                            <div className="form--group">
                                <label htmlFor="isbn">ISBN</label>
                                <input
                                    id="isbn"
                                    value={form.isbn}
                                    onChange={(e) => setForm({ ...form, isbn: e.target.value })}
                                />
                            </div>
                            <div className="form--group">
                                <label htmlFor="publicationDate">Pub. Date</label>
                                <input
                                    id="publicationDate"
                                    type="date"
                                    value={form.publicationDate}
                                    onChange={(e) =>
                                        setForm({ ...form, publicationDate: e.target.value })
                                    }
                                />
                            </div>
                        </div>
                        <div className="form--group">
                            <label htmlFor="publisher">Publisher</label>
                            <input
                                id="publisher"
                                value={form.publisher}
                                onChange={(e) => setForm({ ...form, publisher: e.target.value })}
                            />
                        </div>
                        <div className="form--group">
                            <label htmlFor="imageUrl">Cover Image URL</label>
                            <input
                                id="imageUrl"
                                type="url"
                                value={form.imageUrl}
                                onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                            />
                        </div>
                        <div className="form--group">
                            <label htmlFor="description">Description</label>
                            <textarea
                                id="description"
                                rows={3}
                                value={form.description}
                                onChange={(e) => setForm({ ...form, description: e.target.value })}
                            />
                        </div>
                        <div style={{ display: 'flex', gap: '0.75rem' }}>
                            <button className="primary--btn" type="submit" disabled={savingBook}>
                                {savingBook
                                    ? 'Saving...'
                                    : editingBookId
                                      ? 'Update Book'
                                      : 'Create Book'}
                            </button>
                            {editingBookId && (
                                <button
                                    type="button"
                                    className="primary--btn secondary"
                                    onClick={resetForm}
                                >
                                    Cancel Edit
                                </button>
                            )}
                        </div>
                    </form>

                    <div className="admin--panel">
                        <h2 style={{ marginBottom: '1rem' }}>Manage Catalog</h2>
                        {loadingData ? (
                            <p>Loading books...</p>
                        ) : books.length === 0 ? (
                            <p>No books in catalog yet.</p>
                        ) : (
                            books.map((book) => (
                                <div className="admin--book--row" key={book.id}>
                                    <div>
                                        <strong>{book.title}</strong>
                                        <p style={{ fontSize: '0.85rem', color: '#555' }}>
                                            {book.author} &bull; {formatPrice(book.price)} &bull;{' '}
                                            Stock: {book.stockQuantity}
                                        </p>
                                    </div>
                                    <div className="actions">
                                        <button
                                            className="primary--btn secondary"
                                            onClick={() => handleEditBook(book)}
                                        >
                                            Edit
                                        </button>
                                        <button
                                            className="primary--btn danger"
                                            onClick={() =>
                                                void handleDeleteBook(book.id, book.title)
                                            }
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            ) : (
                <div className="orders--list">
                    {loadingData ? (
                        <p>Loading orders...</p>
                    ) : orders.length === 0 ? (
                        <div className="status--banner empty">No orders placed yet.</div>
                    ) : (
                        orders.map((order) => (
                            <article className="order--card" key={order.id}>
                                <div className="order--card--header">
                                    <div>
                                        <strong>Order #{order.id.slice(0, 8)}</strong>
                                        <p style={{ fontSize: '0.85rem', color: '#555' }}>
                                            Customer: {order.userId.slice(0, 8)} &bull;{' '}
                                            {formatDate(order.createdAt)}
                                        </p>
                                    </div>
                                    <span className={`badge--pill ${order.status}`}>
                                        {order.status}
                                    </span>
                                </div>
                                <div className="order--card--footer">
                                    <strong>
                                        Total: {formatPrice(order.totalAmount)} ({order.items.length}{' '}
                                        items)
                                    </strong>
                                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                                        {order.status === 'pending' && (
                                            <button
                                                className="primary--btn danger"
                                                onClick={() =>
                                                    void handleOrderStatusChange(
                                                        order.id,
                                                        'cancelled',
                                                    )
                                                }
                                            >
                                                Cancel
                                            </button>
                                        )}
                                        {order.status === 'paid' && (
                                            <button
                                                className="primary--btn"
                                                onClick={() =>
                                                    void handleOrderStatusChange(
                                                        order.id,
                                                        'processing',
                                                    )
                                                }
                                            >
                                                Mark Processing
                                            </button>
                                        )}
                                        {order.status === 'processing' && (
                                            <button
                                                className="primary--btn"
                                                onClick={() =>
                                                    void handleOrderStatusChange(
                                                        order.id,
                                                        'shipped',
                                                    )
                                                }
                                            >
                                                Mark Shipped
                                            </button>
                                        )}
                                        {order.status === 'shipped' && (
                                            <button
                                                className="primary--btn"
                                                onClick={() =>
                                                    void handleOrderStatusChange(
                                                        order.id,
                                                        'delivered',
                                                    )
                                                }
                                            >
                                                Mark Delivered
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </article>
                        ))
                    )}
                </div>
            )}
        </section>
    );
}
