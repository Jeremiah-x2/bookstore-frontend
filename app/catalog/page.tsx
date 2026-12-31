'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import Book from '../components/Book';
import BookSkeletonGrid from '../components/BookSkeletonGrid';
import { Categories } from '../components/CustomSelect';
import '../components/styles/catalog.scss';
import { syne } from '../fonts';
import { ApiError, booksApi } from '../lib/api';
import type { Book as BookType, PaginationMeta } from '../lib/types';

const GENRE_OPTIONS = ['All Genres', 'Engineering', 'Software', 'Fiction', 'Sci-Fi', 'Business', 'History'];

export default function CatalogPage() {
    const [books, setBooks] = useState<BookType[]>([]);
    const [pagination, setPagination] = useState<PaginationMeta | null>(null);
    const [loading, setLoading] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [searchInput, setSearchInput] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [selectedGenre, setSelectedGenre] = useState('All Genres');
    const [inStockOnly, setInStockOnly] = useState(false);

    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(searchInput.trim());
        }, 250);
        return () => clearTimeout(timer);
    }, [searchInput]);

    const fetchCatalog = useCallback(
        async (page: number, append: boolean) => {
            if (append) {
                setLoadingMore(true);
            } else {
                setLoading(true);
            }
            setError(null);

            try {
                const res = await booksApi.list({
                    page,
                    limit: 12,
                    search: debouncedSearch || undefined,
                    genre: selectedGenre === 'All Genres' ? undefined : selectedGenre,
                    inStock: inStockOnly ? true : undefined,
                    sortBy: 'createdAt',
                    sortOrder: 'desc',
                });

                setBooks((prev) => (append ? [...prev, ...res.books] : res.books));
                setPagination(res.pagination);
            } catch (err) {
                setError(err instanceof ApiError ? err.message : 'Failed to load books');
            } finally {
                setLoading(false);
                setLoadingMore(false);
            }
        },
        [debouncedSearch, selectedGenre, inStockOnly],
    );

    useEffect(() => {
        void fetchCatalog(1, false);
    }, [fetchCatalog]);

    const hasMore = pagination ? pagination.page < pagination.totalPages : false;

    return (
        <section className={`all--books ${syne.className}`}>
            <div className="search--books">
                <div className="search--input">
                    <input
                        type="text"
                        value={searchInput}
                        onChange={(e) => setSearchInput(e.target.value)}
                        name="search"
                        placeholder="Search by book title, author, genre, or ISBN..."
                    />
                </div>
                <div className="filter">
                    <p>
                        Results{' '}
                        <span>
                            {pagination
                                ? `${pagination.total} book${pagination.total === 1 ? '' : 's'} found`
                                : 'Loading...'}
                        </span>
                    </p>
                    <div className="filters" style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                        <Categories
                            options={GENRE_OPTIONS}
                            currentValue={selectedGenre}
                            setCategoriesCurrentValue={setSelectedGenre}
                        />
                        <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', cursor: 'pointer' }}>
                            <input
                                type="checkbox"
                                checked={inStockOnly}
                                onChange={(e) => setInStockOnly(e.target.checked)}
                            />
                            In stock only
                        </label>
                    </div>
                </div>
            </div>

            {error && (
                <div className="status--banner error">
                    <p>{error}</p>
                    <button
                        className="primary--btn"
                        style={{ marginTop: '0.75rem' }}
                        onClick={() => void fetchCatalog(1, false)}
                    >
                        Retry
                    </button>
                </div>
            )}

            {loading ? (
                <BookSkeletonGrid box={12} />
            ) : books.length === 0 ? (
                <div className="status--banner empty">
                    <p>No books found matching your filters.</p>
                    {(debouncedSearch || selectedGenre !== 'All Genres' || inStockOnly) && (
                        <button
                            className="primary--btn"
                            style={{ marginTop: '1rem' }}
                            onClick={() => {
                                setSearchInput('');
                                setSelectedGenre('All Genres');
                                setInStockOnly(false);
                            }}
                        >
                            Clear Filters
                        </button>
                    )}
                </div>
            ) : (
                <div className="books">
                    {books.map((item) => (
                        <Book book={item} key={item.id} />
                    ))}
                </div>
            )}

            {hasMore && pagination && (
                <div className="more">
                    <button
                        onClick={() => void fetchCatalog(pagination.page + 1, true)}
                        disabled={loadingMore}
                        className={syne.className}
                    >
                        {loadingMore ? 'Loading...' : 'See More'}{' '}
                        <Image src="/images/arrow-down.svg" width={16} height={8} alt="Load more" />
                    </button>
                </div>
            )}

            {!loading && books.length > 0 && (
                <div style={{ marginTop: '1.5rem', textAlign: 'center' }}>
                    <Link href="/checkout">Go to Cart</Link>
                </div>
            )}
        </section>
    );
}
