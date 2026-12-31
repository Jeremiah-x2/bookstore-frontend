export function formatPrice(minorUnits: number): string {
    return `$${(minorUnits / 100).toFixed(2)}`;
}

export function formatDate(isoDate: string): string {
    const parsed = new Date(isoDate);
    if (Number.isNaN(parsed.getTime())) {
        return isoDate;
    }
    return parsed.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    });
}

export function getBookImageSrc(imageUrl: string | null | undefined): string {
    if (!imageUrl) {
        return '/images/BookOpen.svg';
    }
    try {
        const parsed = new URL(imageUrl);
        if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
            return imageUrl;
        }
    } catch {
        // Relative image paths under /public are allowed
        if (imageUrl.startsWith('/')) {
            return imageUrl;
        }
    }
    return '/images/BookOpen.svg';
}
