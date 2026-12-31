import Image from 'next/image';
import Link from 'next/link';
import { syne, unica } from './fonts';
import './components/styles/notFound.scss';

export default function NotFound() {
    return (
        <section className={`not--found ${syne.className}`}>
            <div>
                <Image src="/images/error.svg" width={350} height={350} alt="Not found" />
                <h5 className={unica.className}>Oops! This page does not exist</h5>
                <p>Please return to an existing page.</p>
                <Link href="/">
                    <button>Go back Home</button>
                </Link>
            </div>
        </section>
    );
}
