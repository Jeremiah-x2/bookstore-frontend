'use client';

import CartButton from '@/app/components/CartButton';
import '@/app/components/styles/bookById.scss';
import { syne, unica } from '@/app/fonts';
import { ApiError, booksApi } from '@/app/lib/api';
import { formatPrice, getBookImageSrc } from '@/app/lib/format';
import type { Book } from '@/app/lib/types';
import { useStore } from '@/app/providers/StoreProvider';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';
import { toast } from 'react-toastify';

export default function BookDetailsPage({ params }: { params: { bookId: string } }) {
    const router = useRouter();
    const { user, addToCart, getBookCartQuantity } = useStore();
    const [book, setBook] = useState<Book | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [buying, setBuying] = useState(false);

    const loadBook = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await booksApi.getById(params.bookId);
            setBook(res.book);
        } catch (err) {
            setError(err instanceof ApiError ? err.message : 'Unable to load book details');
        } finally {
            setLoading(false);
        }
    }, [params.bookId]);

    useEffect(() => {
        void loadBook();
    }, [loadBook]);

    async function handleBuyNow() {
        if (!book) {
            return;
        }
        if (!user) {
            toast.info('Please log in to purchase books');
            router.push('/user/login');
            return;
        }
        setBuying(true);
        try {
            if (getBookCartQuantity(book.id) === 0) {
                await addToCart(book.id, 1);
            }
            router.push('/checkout');
        } catch (err) {
            toast.error(err instanceof ApiError ? err.message : 'Unable to add book to cart');
        } finally {
            setBuying(false);
        }
    }

    if (loading) {
        return <BookByIdSkeleton />;
    }

    if (error || !book) {
        return (
            <section className={syne.className}>
                <div className="status--banner error">
                    <p>{error || 'Book not found'}</p>
                    <div style={{ marginTop: '1rem', display: 'flex', gap: '0.75rem' }}>
                        <button className="primary--btn" onClick={() => void loadBook()}>
                            Retry
                        </button>
                        <Link href="/catalog">
                            <button className="primary--btn secondary">Back to Catalog</button>
                        </Link>
                    </div>
                </div>
            </section>
        );
    }

    const metadataItems: Array<[string, string]> = [
        ['Genre', book.genre || 'General'],
        ['Language', book.language],
        ['Stock', book.stockQuantity > 0 ? `${book.stockQuantity} available` : 'Out of stock'],
        ...(book.isbn ? [['ISBN', book.isbn] as [string, string]] : []),
        ...(book.publisher ? [['Publisher', book.publisher] as [string, string]] : []),
        ...(book.publicationDate
            ? [['Publication Date', book.publicationDate] as [string, string]]
            : []),
    ];

    return (
        <section className={syne.className}>
            <div className="product--details">
                <Image
                    src={getBookImageSrc(book.imageUrl)}
                    width={280}
                    height={418}
                    alt={book.title}
                />
                <div className="book--details">
                    <div className={`title ${unica.className}`}>
                        <h5>{book.title}</h5>
                    </div>
                    <p className="author">Author: {book.author}</p>
                    <p className="about--book">
                        {book.description || 'No description provided for this title.'}
                    </p>
                    <div className={`purchase ${syne.className}`}>
                        <div>
                            <span className="price">{formatPrice(book.price)}</span>
                            <button
                                className={`buy ${syne.className}`}
                                onClick={handleBuyNow}
                                disabled={buying || book.stockQuantity <= 0}
                            >
                                {book.stockQuantity <= 0
                                    ? 'Out of Stock'
                                    : buying
                                      ? 'Adding...'
                                      : 'Buy Now'}
                            </button>
                        </div>
                        <CartButton book={book} />
                    </div>
                </div>
            </div>

            <div className={`details ${unica.className}`}>
                {metadataItems.map(([label, value]) => (
                    <div key={label}>
                        <span>{label}:</span> {value}
                    </div>
                ))}
            </div>
        </section>
    );
}

function BookByIdSkeleton() {
    return (
        <div className="book--skeleton">
            <div className="top">
                <div className="image">
                    <Skeleton height="100%" />
                </div>
                <div className="book--desc">
                    <h4>
                        <Skeleton height="100%" />
                    </h4>
                    <p className="title">
                        <Skeleton height="100%" />
                    </p>
                    <p className="desc">
                        <Skeleton height="100%" />
                    </p>
                    <div>
                        <Skeleton height="100%" />
                    </div>
                </div>
            </div>
        </div>
    );
}
