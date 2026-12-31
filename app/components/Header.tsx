'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { FaBars, FaTimes } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { unica } from '../fonts';
import { useStore } from '../providers/StoreProvider';

export default function Header() {
    const router = useRouter();
    const { user, authLoading, cart, logout } = useStore();
    const [menuOpen, setMenuOpen] = useState(false);
    const [sticky, setSticky] = useState(false);
    const [loggingOut, setLoggingOut] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            setSticky(window.scrollY > 200);
        };
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    async function handleLogout() {
        setLoggingOut(true);
        try {
            await logout();
            toast.success('Logged out');
            setMenuOpen(false);
            router.push('/');
        } catch {
            toast.error('Failed to log out');
        } finally {
            setLoggingOut(false);
        }
    }

    const cartCount = cart?.itemCount ?? 0;

    return (
        <header className={sticky ? 'sticky' : ''}>
            <Link href="/" onClick={() => setMenuOpen(false)}>
                <div className={`logo ${unica.className}`}>
                    <Image src="/images/BookOpen.svg" width={26} height={22} alt="Store Logo" />
                    BOOKSTORE
                </div>
            </Link>

            <div className={`cart ${menuOpen ? 'show' : ''}`}>
                <nav className="nav--links">
                    <Link
                        href="/catalog"
                        className={unica.className}
                        onClick={() => setMenuOpen(false)}
                    >
                        Catalog
                    </Link>
                    {user && (
                        <Link
                            href="/orders"
                            className={unica.className}
                            onClick={() => setMenuOpen(false)}
                        >
                            Orders
                        </Link>
                    )}
                    {user?.role === 'admin' && (
                        <Link
                            href="/admin"
                            className={unica.className}
                            onClick={() => setMenuOpen(false)}
                        >
                            Admin
                        </Link>
                    )}
                </nav>

                {authLoading ? null : user ? (
                    <>
                        <Link
                            href={`/user/${user.id}`}
                            className={`${unica.className} acct`}
                            onClick={() => setMenuOpen(false)}
                        >
                            Account
                        </Link>
                        <button onClick={handleLogout} disabled={loggingOut} className="sign">
                            {loggingOut ? 'Logging out...' : 'Logout'}
                        </button>
                    </>
                ) : (
                    <div className="account--auth">
                        <Link href="/user/login" onClick={() => setMenuOpen(false)}>
                            <button className={`${unica.className} login`}>Login</button>
                        </Link>
                        <Link href="/user/signup" onClick={() => setMenuOpen(false)}>
                            <button className={`sign ${unica.className}`}>Sign Up</button>
                        </Link>
                    </div>
                )}

                <Link
                    href="/checkout"
                    className="cart--link"
                    aria-label="Shopping cart"
                    onClick={() => setMenuOpen(false)}
                >
                    <Image src="/images/SHOPPING_CART.svg" width={34} height={24} alt="Cart" />
                    {cartCount > 0 && <span className="cart--badge">{cartCount}</span>}
                </Link>
            </div>

            <div className="hamburger" onClick={() => setMenuOpen((prev) => !prev)}>
                {!menuOpen ? <FaBars /> : <FaTimes />}
            </div>
        </header>
    );
}
