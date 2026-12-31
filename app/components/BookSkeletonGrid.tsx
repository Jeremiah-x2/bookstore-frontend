'use client';

import React from 'react';
import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';

export default function BookSkeletonGrid({
    box = 10,
    gap = '1rem',
}: {
    box?: number;
    gap?: string;
}) {
    return (
        <div
            style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
                rowGap: '1rem',
                columnGap: gap,
            }}
        >
            {Array.from({ length: box }).map((_, index) => (
                <div
                    key={index}
                    style={{
                        border: '1px solid #ccc',
                        marginBottom: '0.5rem',
                        width: 200,
                        height: 300,
                    }}
                >
                    <Skeleton width={200} height={300} borderRadius={12} />
                </div>
            ))}
        </div>
    );
}
