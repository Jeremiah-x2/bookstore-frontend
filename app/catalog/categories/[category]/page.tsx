'use client';

import Book from '@/app/components/Book';
import BookSkeletonGrid from '@/app/components/BookSkeletonGrid';
import '@/app/components/styles/categories.scss';
import { syne } from '@/app/fonts';
import { ApiError, booksApi } from '@/app/lib/api';
import type { Book as BookType } from '@/app/lib/types';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';

export default function CategoryPage({ params }: { params: { category: string } }) {
    const genre = decodeURIComponent(params.category);
    const [books, setBooks] = useState<BookType[] | null>(null);
    const [error, setError] = useState<string | null>(null);

    const loadCategoryBooks = useCallback(async () => {
        setError(null);
        setBooks(null);
        try {
            const res = await booksApi.list({ genre, limit: 40 });
            setBooks(res.books);
        } catch (err) {
            setError(err instanceof ApiError ? err.message : 'Unable to load category');
            setBooks([]);
        }
    }, [genre]);

    useEffect(() => {
        void loadCategoryBooks();
    }, [loadCategoryBooks]);

    if (books === null) {
        return <BookSkeletonGrid box={12} gap="2rem" />;
    }

    if (error) {
        return (
            <div className={`status--banner error ${syne.className}`}>
                <p>{error}</p>
                <button
                    className="primary--btn"
                    style={{ marginTop: '0.75rem' }}
                    onClick={() => void loadCategoryBooks()}
                >
                    Retry
                </button>
            </div>
        );
    }

    if (books.length === 0) {
        return (
            <div className={`status--banner empty ${syne.className}`}>
                <p>No books found in &ldquo;{genre}&rdquo;.</p>
                <Link href="/catalog">
                    <button className="primary--btn" style={{ marginTop: '1rem' }}>
                        Browse Full Catalog
                    </button>
                </Link>
            </div>
        );
    }

    return (
        <div className="books--categories">
            {books.map((item) => (
                <Book book={item} key={item.id} />
            ))}
        </div>
    );
}
