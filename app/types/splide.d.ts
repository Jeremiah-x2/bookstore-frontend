declare module '@splidejs/react-splide' {
    import type React from 'react';

    export interface SplideProps {
        options?: Record<string, unknown>;
        className?: string;
        style?: React.CSSProperties;
        children?: React.ReactNode;
    }

    export const Splide: React.ComponentType<SplideProps>;

    export const SplideSlide: React.ComponentType<{
        className?: string;
        style?: React.CSSProperties;
        children?: React.ReactNode;
    }>;
}
