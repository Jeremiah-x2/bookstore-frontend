'use client';

import { useState } from 'react';
import { toast } from 'react-toastify';
import { ApiError } from '../lib/api';
import type { Book } from '../lib/types';
import { useStore } from '../providers/StoreProvider';
import './styles/updatebtn.scss';

export default function UpdateCartButton({ book, quantity }: { book: Book; quantity: number }) {
    const { updateCartItem, removeCartItem } = useStore();
    const [pending, setPending] = useState(false);

    async function handleDecrease() {
        setPending(true);
        try {
            if (quantity <= 1) {
                await removeCartItem(book.id);
            } else {
                await updateCartItem(book.id, quantity - 1);
            }
        } catch (err) {
            const message = err instanceof ApiError ? err.message : 'Failed to update cart';
            toast.error(message);
        } finally {
            setPending(false);
        }
    }

    async function handleIncrease() {
        setPending(true);
        try {
            await updateCartItem(book.id, quantity + 1);
        } catch (err) {
            const message = err instanceof ApiError ? err.message : 'Failed to update cart';
            toast.error(message);
        } finally {
            setPending(false);
        }
    }

    return (
        <div className="update--cart">
            <button
                className="increase"
                onClick={handleDecrease}
                disabled={pending}
                aria-label="Decrease quantity"
            >
                -
            </button>
            <span className="count">{quantity}</span>
            <button
                className="add"
                onClick={handleIncrease}
                disabled={pending || quantity >= book.stockQuantity}
                aria-label="Increase quantity"
            >
                +
            </button>
        </div>
    );
}
