'use client';

import Image from 'next/image';
import Link from 'next/link';
import { formatPrice, getBookImageSrc } from '../lib/format';
import type { Book as BookType } from '../lib/types';
import CartButton from './CartButton';
import './styles/book.scss';

export default function Book({ book }: { book: BookType }) {
    const displayTitle = book.title.length > 22 ? `${book.title.slice(0, 22)}...` : book.title;

    return (
        <div className="books--item">
            <Link href={`/catalog/${book.id}`}>
                <Image
                    src={getBookImageSrc(book.imageUrl)}
                    width={200}
                    height={300}
                    alt={book.title}
                />
                <div className="about">
                    <p>
                        Title <span>{displayTitle}</span>
                    </p>
                    <p>
                        Author <span>{book.author}</span>
                    </p>
                </div>
            </Link>
            <div className="buy">
                <div>
                    <span className="price">{formatPrice(book.price)}</span>
                </div>
                <CartButton book={book} />
            </div>
        </div>
    );
}
