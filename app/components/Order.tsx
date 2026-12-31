'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { toast } from 'react-toastify';
import { syne } from '../fonts';
import { ApiError } from '../lib/api';
import { formatPrice, getBookImageSrc } from '../lib/format';
import type { CartItem } from '../lib/types';
import { useStore } from '../providers/StoreProvider';
import './styles/cartItem.scss';

export default function OrderItem({ item }: { item: CartItem }) {
    const { updateCartItem, removeCartItem } = useStore();
    const [pending, setPending] = useState(false);

    async function handleDecrement() {
        setPending(true);
        try {
            if (item.quantity <= 1) {
                await removeCartItem(item.bookId);
            } else {
                await updateCartItem(item.bookId, item.quantity - 1);
            }
        } catch (err) {
            toast.error(err instanceof ApiError ? err.message : 'Unable to update quantity');
        } finally {
            setPending(false);
        }
    }

    async function handleIncrement() {
        setPending(true);
        try {
            await updateCartItem(item.bookId, item.quantity + 1);
        } catch (err) {
            toast.error(err instanceof ApiError ? err.message : 'Unable to update quantity');
        } finally {
            setPending(false);
        }
    }

    async function handleRemove() {
        setPending(true);
        try {
            await removeCartItem(item.bookId);
            toast.success(`Removed "${item.title}"`);
        } catch (err) {
            toast.error(err instanceof ApiError ? err.message : 'Unable to remove item');
        } finally {
            setPending(false);
        }
    }

    return (
        <div className={`order--item ${syne.className}`}>
            <Link href={`/catalog/${item.bookId}`}>
                <Image
                    src={getBookImageSrc(item.imageUrl)}
                    width={100}
                    height={150}
                    sizes="(max-width: 600px) 50px"
                    alt={item.title}
                />
            </Link>
            <div className="desc">
                <div>
                    <p>{item.title}</p>
                    <p>{item.author}</p>
                </div>
                <div className="cart--add">
                    <div className="update--cart">
                        <button
                            className="decrease"
                            onClick={handleDecrement}
                            disabled={pending}
                            aria-label="Decrease quantity"
                        >
                            -
                        </button>
                        <span className="count">{item.quantity}</span>
                        <button
                            className="add"
                            onClick={handleIncrement}
                            disabled={pending || item.quantity >= item.stockQuantity}
                            aria-label="Increase quantity"
                        >
                            +
                        </button>
                    </div>
                </div>
            </div>
            <div className="p--delete">
                <p>
                    {formatPrice(item.price)} <br />
                    <span>{item.quantity} Item(s)</span>
                    <br />
                    <span>Total: {formatPrice(item.lineTotal)}</span>
                </p>
                <button
                    className="delete--order"
                    onClick={handleRemove}
                    disabled={pending}
                    aria-label={`Remove ${item.title}`}
                >
                    <Image src="/images/TRASH.svg" width={30} height={32} alt="Delete" />
                </button>
            </div>
        </div>
    );
}
