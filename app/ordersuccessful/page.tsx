'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import '../components/styles/orderSuccessful.scss';
import { syne, unica } from '../fonts';

function SuccessfulOrderContent() {
    const searchParams = useSearchParams();
    const orderId = searchParams.get('orderId');

    return (
        <div className={`order--success ${syne.className}`}>
            <Image
                src="/images/success-anim.svg"
                width={380}
                height={380}
                alt="Order placed successfully"
            />
            <p className={`thanks ${unica.className}`}>Thank you for your order</p>
            <p className="check--email">
                {orderId
                    ? `Order #${orderId.slice(0, 8)} has been created (payment status: pending).`
                    : 'Your order has been created and is awaiting payment confirmation.'}
            </p>
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}>
                <Link href={orderId ? `/orders/${orderId}` : '/orders'}>
                    <button>View Order</button>
                </Link>
                <Link href="/catalog">
                    <button>
                        <Image
                            src="/images/SHOPPING_CART.svg"
                            width={26}
                            height={24}
                            alt="Continue shopping"
                        />
                        Continue Shopping
                    </button>
                </Link>
            </div>
        </div>
    );
}

export default function SuccessfulOrderPage() {
    return (
        <Suspense fallback={null}>
            <SuccessfulOrderContent />
        </Suspense>
    );
}
