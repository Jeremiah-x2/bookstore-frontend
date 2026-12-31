'use client';

import '@/app/components/styles/authenticate.scss';
import { syne } from '@/app/fonts';
import { ApiError } from '@/app/lib/api';
import { useStore } from '@/app/providers/StoreProvider';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import React, { useState } from 'react';
import { toast } from 'react-toastify';

export default function SignupPage() {
    const router = useRouter();
    const { register } = useStore();
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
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

        if (formData.name.trim().length < 2) {
            setError('Name must be at least 2 characters');
            return;
        }
        if (formData.password.length < 8) {
            setError('Password must be at least 8 characters');
            return;
        }
        if (formData.password !== formData.confirmPassword) {
            setError('Passwords do not match');
            return;
        }

        setSubmitting(true);
        try {
            await register({
                name: formData.name.trim(),
                email: formData.email.trim(),
                password: formData.password,
            });
            toast.success('Account created successfully');
            router.push('/');
        } catch (err) {
            const msg = err instanceof ApiError ? err.message : 'Unable to create account';
            setError(msg);
            toast.error(msg);
        } finally {
            setSubmitting(false);
        }
    }

    const passwordMismatch =
        formData.confirmPassword.length > 0 && formData.password !== formData.confirmPassword;

    return (
        <div className={`form ${syne.className}`}>
            {error && <div className="status--banner error">{error}</div>}
            <form onSubmit={handleSubmit}>
                <label htmlFor="name">Name:</label>
                <input
                    type="text"
                    name="name"
                    id="name"
                    value={formData.name}
                    placeholder="Enter your name"
                    onChange={handleChange}
                    required
                    minLength={2}
                />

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
                <div className={passwordMismatch ? 'match--error' : ''}>
                    <input
                        type="password"
                        name="password"
                        id="password"
                        value={formData.password}
                        onChange={handleChange}
                        placeholder="Create a password (min 8 characters)"
                        required
                        minLength={8}
                    />
                </div>

                <label htmlFor="confirmPassword">Confirm Password:</label>
                <input
                    type="password"
                    name="confirmPassword"
                    id="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    placeholder="Confirm password"
                    required
                    minLength={8}
                />

                <button className="create--acct--btn btn" disabled={submitting}>
                    {submitting ? 'Creating account...' : 'Signup'}
                </button>
            </form>
            <p>
                Already have an account? <Link href="/user/login">Login</Link>
            </p>
        </div>
    );
}
