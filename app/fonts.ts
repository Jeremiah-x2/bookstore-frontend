import { Inter, Syne, Unica_One } from 'next/font/google';

export const inter = Inter({ subsets: ['latin'] });

export const unica = Unica_One({
    subsets: ['latin'],
    weight: ['400'],
});

export const syne = Syne({
    subsets: ['latin'],
    weight: ['400', '500', '600', '700', '800'],
});
