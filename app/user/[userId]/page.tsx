'use client';

import { syne } from '@/app/fonts';
import { ApiError, usersApi } from '@/app/lib/api';
import { formatDate } from '@/app/lib/format';
import type { PublicUser } from '@/app/lib/types';
import { useStore } from '@/app/providers/StoreProvider';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';

export default function UserProfilePage({ params }: { params: { userId: string } }) {
    const { user: currentUser, authLoading } = useStore();
    const [profile, setProfile] = useState<PublicUser | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (authLoading) {
            return;
        }
        if (!currentUser) {
            setLoading(false);
            return;
        }

        let cancelled = false;
        async function fetchProfile() {
            setLoading(true);
            setError(null);
            try {
                const res = await usersApi.getById(params.userId);
                if (!cancelled) {
                    setProfile(res.user);
                }
            } catch (err) {
                if (!cancelled) {
                    setError(
                        err instanceof ApiError ? err.message : 'Unable to load account details',
                    );
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        void fetchProfile();
        return () => {
            cancelled = true;
        };
    }, [authLoading, currentUser, params.userId]);

    if (authLoading || loading) {
        return (
            <section className={`profile--page ${syne.className}`}>
                <div className="order--card">
                    <Skeleton count={4} height={24} style={{ marginBottom: '0.5rem' }} />
                </div>
            </section>
        );
    }

    if (!currentUser) {
        return (
            <section className={`profile--page ${syne.className}`}>
                <div className="status--banner empty">
                    <p>Log in to view your account details.</p>
                    <Link href="/user/login">
                        <button className="primary--btn" style={{ marginTop: '1rem' }}>
                            Login
                        </button>
                    </Link>
                </div>
            </section>
        );
    }

    if (error || !profile) {
        return (
            <section className={`profile--page ${syne.className}`}>
                <div className="status--banner error">
                    <p>{error || 'Profile not found'}</p>
                    <Link href="/">
                        <button className="primary--btn secondary" style={{ marginTop: '0.75rem' }}>
                            Go Home
                        </button>
                    </Link>
                </div>
            </section>
        );
    }

    return (
        <section className={`profile--page ${syne.className}`}>
            <h1>Account Profile</h1>
            <div className="order--card">
                <div className="order--card--header">
                    <div>
                        <h2>{profile.name}</h2>
                        <p>{profile.email}</p>
                    </div>
                    <span className="badge--pill paid">{profile.role}</span>
                </div>
                {profile.createdAt && (
                    <p style={{ marginBottom: '1rem', color: '#555' }}>
                        Member since {formatDate(profile.createdAt)}
                    </p>
                )}
                <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                    <Link href="/orders">
                        <button className="primary--btn">View Order History</button>
                    </Link>
                    <Link href="/checkout">
                        <button className="primary--btn secondary">View Cart</button>
                    </Link>
                    {profile.role === 'admin' && (
                        <Link href="/admin">
                            <button className="primary--btn secondary">Admin Dashboard</button>
                        </Link>
                    )}
                </div>
            </div>
        </section>
    );
}
