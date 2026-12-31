'use client';

export default function BookDetailError({
    error,
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    return (
        <div className="status--banner error">
            <p>{error.message || 'Unable to render book details.'}</p>
            <button className="primary--btn" onClick={() => reset()}>
                Try again
            </button>
        </div>
    );
}
