'use client';

import '@/app/components/styles/authenticate.scss';
import { syne } from '@/app/fonts';
import { ApiError } from '@/app/lib/api';
import { useStore } from '@/app/providers/StoreProvider';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import React, { useState } from 'react';
import { toast } from 'react-toastify';

export default function LoginPage() {
    const router = useRouter();
    const { login } = useStore();
    const [formData, setFormData] = useState({
        email: '',
        password: '',
    });
    const [error, setError] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);

    function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
        setFormData((prev) => ({
            ...prev,
            [e.target.name]: e.target.value,
        }));
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setError(null);
        setSubmitting(true);

        try {
            await login({
                email: formData.email.trim(),
                password: formData.password,
            });
            toast.success('Logged in successfully');
            router.push('/');
        } catch (err) {
            const msg = err instanceof ApiError ? err.message : 'Unable to sign in';
            setError(msg);
            toast.error(msg);
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <div className={`form ${syne.className}`}>
            {error && <div className="status--banner error">{error}</div>}
            <form onSubmit={handleSubmit}>
                <label htmlFor="email">Email:</label>
                <input
                    type="email"
                    name="email"
                    id="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Email"
                    required
                />

                <label htmlFor="password">Password:</label>
                <input
                    type="password"
                    name="password"
                    id="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Password"
                    required
                />

                <button className="create--acct--btn btn" disabled={submitting}>
                    {submitting ? 'Signing in...' : 'Login'}
                </button>
            </form>
            <p>
                Don&apos;t have an account? <Link href="/user/signup">Sign Up</Link>
            </p>
        </div>
    );
}
