import Image from 'next/image';
import Link from 'next/link';
import { getBookImageSrc } from '../lib/format';
import type { Book } from '../lib/types';
import './styles/book.scss';

export default function TrendingBook({ book }: { book: Book }) {
    return (
        <div className="books">
            <Link href={`/catalog/${book.id}`}>
                <Image
                    src={getBookImageSrc(book.imageUrl)}
                    width={200}
                    height={300}
                    alt={book.title}
                />
            </Link>
        </div>
    );
}
