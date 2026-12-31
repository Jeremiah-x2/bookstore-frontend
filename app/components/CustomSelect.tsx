'use client';

import Image from 'next/image';
import { useState } from 'react';
import { syne } from '../fonts';
import './styles/select.scss';

interface CategoriesProps {
    options: string[];
    currentValue: string;
    setCategoriesCurrentValue: (value: string) => void;
}

export function Categories({
    options,
    currentValue,
    setCategoriesCurrentValue,
}: CategoriesProps) {
    const [open, setOpen] = useState(false);

    return (
        <div className={`select ${syne.className}`}>
            <p className="current--value" onClick={() => setOpen((prev) => !prev)}>
                {currentValue}{' '}
                <Image src="/images/arrow-down.svg" width={16} height={8} alt="Arrow down" />
            </p>
            <div className={`select--lists ${open ? '' : 'hide'}`}>
                <ul>
                    {options
                        .filter((item) => item !== currentValue)
                        .map((item) => (
                            <li
                                key={item}
                                onClick={() => {
                                    setCategoriesCurrentValue(item);
                                    setOpen(false);
                                }}
                            >
                                {item}
                            </li>
                        ))}
                </ul>
            </div>
        </div>
    );
}
