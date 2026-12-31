'use client';

import { useGSAP } from '@gsap/react';
import { Splide, SplideSlide } from '@splidejs/react-splide';
import '@splidejs/react-splide/css';
import gsap from 'gsap';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import Book from './components/Book';
import BookSkeletonGrid from './components/BookSkeletonGrid';
import './components/styles/page.scss';
import TrendingBook from './components/TrendingBook';
import { syne, unica } from './fonts';
import { ApiError, booksApi } from './lib/api';
import { formatPrice, getBookImageSrc } from './lib/format';
import type { Book as BookType } from './lib/types';

const FEATURED_CATEGORIES = [
    'engineering',
    'software',
    'fiction',
    'sci-fi',
    'business',
    'history',
];

export default function Home() {
    const heroRef = useRef<HTMLElement | null>(null);
    const [books, setBooks] = useState<BookType[] | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [search, setSearch] = useState('');

    useGSAP(
        () => {
            gsap.from('.hero .left .what .span', {
                y: -40,
                opacity: 0,
                duration: 0.9,
                stagger: 0.12,
            });
            gsap.from('.hero .right img', {
                scale: 0.85,
                opacity: 0,
                duration: 1,
            });
        },
        { scope: heroRef },
    );

    async function loadBooks() {
        setError(null);
        try {
            const data = await booksApi.list({ limit: 30, sortBy: 'createdAt', sortOrder: 'desc' });
            setBooks(data.books);
        } catch (err) {
            setError(err instanceof ApiError ? err.message : 'Unable to load catalog');
            setBooks([]);
        }
    }

    useEffect(() => {
        void loadBooks();
    }, []);

    const normalizedQuery = search.trim().toLowerCase();
    const searchMatches =
        books && normalizedQuery
            ? books
                  .filter(
                      (item) =>
                          item.title.toLowerCase().includes(normalizedQuery) ||
                          item.author.toLowerCase().includes(normalizedQuery) ||
                          item.genre.toLowerCase().includes(normalizedQuery),
                  )
                  .slice(0, 6)
            : [];

    const availableGenres = books
        ? Array.from(new Set(books.map((b) => b.genre.trim()).filter(Boolean))).slice(0, 2)
        : [];

    return (
        <main>
            <section ref={heroRef} className={`hero ${syne.className}`}>
                <div className="left">
                    <div className="what">
                        <p className="span">What book you</p>
                        <p className="span">looking for?</p>
                    </div>
                    <p className="explore">Explore our catalog and find your next read.</p>
                    <div className="search">
                        <input
                            type="text"
                            placeholder="Type the name of book or author..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                        {normalizedQuery !== '' && searchMatches.length > 0 && (
                            <div className="search--result">
                                {searchMatches.map((item) => (
                                    <Link href={`/catalog/${item.id}`} key={item.id}>
                                        <div>
                                            <Image
                                                src={getBookImageSrc(item.imageUrl)}
                                                width={50}
                                                height={75}
                                                alt={item.title}
                                            />
                                            <div>
                                                <p>{item.title}</p>
                                                <p>{item.author}</p>
                                                <p>{formatPrice(item.price)}</p>
                                            </div>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        )}
                    </div>
                    <Link href="/catalog" className="btn--explore" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', textDecoration: 'none' }}>
                        <span>Explore</span>
                        <Image src="/images/Binoculars.svg" width={24} height={18} alt="Explore" />
                    </Link>
                </div>
                <div className="right">
                    <Image src="/images/hero.svg" width={528} height={538} alt="Bookstore hero" />
                </div>
            </section>

            {error && (
                <div className={`status--banner error ${syne.className}`}>
                    <p>{error}</p>
                    <button
                        className="primary--btn"
                        style={{ marginTop: '0.75rem' }}
                        onClick={() => void loadBooks()}
                    >
                        Retry
                    </button>
                </div>
            )}

            <section className={`trending--books ${unica.className}`}>
                <div className="heading">
                    <h4>TRENDING BOOKS</h4>
                    <p>Drag to explore</p>
                </div>
                {books === null ? (
                    <BookSkeletonGrid box={5} gap="2rem" />
                ) : books.length === 0 ? (
                    <div className={`status--banner empty ${syne.className}`}>
                        No books in the catalog yet.
                    </div>
                ) : (
                    <Splide
                        options={{
                            perPage: Math.min(5, books.length),
                            wheel: true,
                            pagination: false,
                            breakpoints: {
                                600: { perPage: 1 },
                                900: { perPage: Math.min(3, books.length) },
                            },
                        }}
                    >
                        {books.slice(0, 15).map((item) => (
                            <SplideSlide
                                key={item.id}
                                style={{
                                    display: 'flex',
                                    justifyContent: 'center',
                                }}
                            >
                                <TrendingBook book={item} />
                            </SplideSlide>
                        ))}
                    </Splide>
                )}
            </section>

            <section className="categories--section">
                <p>CATEGORIES</p>
                <div className="categories">
                    {FEATURED_CATEGORIES.map((category) => (
                        <Link href={`/catalog/categories/${encodeURIComponent(category)}`} key={category}>
                            <div className="category">
                                {category.charAt(0).toUpperCase() + category.slice(1)}
                            </div>
                        </Link>
                    ))}
                </div>
            </section>

            {availableGenres.map((genreName) => {
                const genreBooks = (books ?? []).filter(
                    (b) => b.genre.toLowerCase() === genreName.toLowerCase(),
                );
                if (genreBooks.length === 0) {
                    return null;
                }
                return (
                    <section key={genreName} className={`beauty ${unica.className}`}>
                        <h4>
                            <Image src="/images/PATH.svg" width={26} height={22} alt="" />
                            {genreName}
                        </h4>
                        <Splide
                            options={{
                                pagination: false,
                                perPage: Math.min(5, genreBooks.length),
                                wheel: true,
                                breakpoints: {
                                    640: { perPage: 1 },
                                    900: { perPage: Math.min(3, genreBooks.length) },
                                },
                            }}
                        >
                            {genreBooks.map((item) => (
                                <SplideSlide key={item.id}>
                                    <Book book={item} />
                                </SplideSlide>
                            ))}
                        </Splide>
                    </section>
                );
            })}
        </main>
    );
}
