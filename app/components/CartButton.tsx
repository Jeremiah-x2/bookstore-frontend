'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'react-toastify';
import { ApiError } from '../lib/api';
import type { Book } from '../lib/types';
import { useStore } from '../providers/StoreProvider';
import UpdateCartButton from './UpdateCartButton';

export default function CartButton({ book }: { book: Book }) {
    const router = useRouter();
    const { user, getBookCartQuantity, addToCart } = useStore();
    const [pending, setPending] = useState(false);

    const quantityInCart = getBookCartQuantity(book.id);

    async function handleAdd() {
        if (!user) {
            toast.info('Please log in to add books to your cart');
            router.push('/user/login');
            return;
        }

        setPending(true);
        try {
            await addToCart(book.id, 1);
            toast.success(`Added "${book.title}" to cart`);
        } catch (err) {
            const message = err instanceof ApiError ? err.message : 'Unable to add item to cart';
            toast.error(message);
        } finally {
            setPending(false);
        }
    }

    if (quantityInCart > 0) {
        return <UpdateCartButton book={book} quantity={quantityInCart} />;
    }

    if (book.stockQuantity <= 0) {
        return (
            <button className="buy--btn" disabled title="Out of stock">
                Out
            </button>
        );
    }

    return (
        <button
            className="buy--btn"
            onClick={handleAdd}
            disabled={pending}
            aria-label={`Add ${book.title} to cart`}
        >
            <Image src="/images/SHOPPING_CART.svg" width={26} height={24} alt="Add to cart" />
        </button>
    );
}
