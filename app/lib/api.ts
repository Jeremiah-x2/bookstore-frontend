import type {
    Book,
    BookMutationInput,
    Cart,
    ListBooksParams,
    Order,
    OrderStatus,
    PaginationMeta,
    PublicUser,
} from './types';

export interface ApiErrorDetail {
    path?: string;
    message: string;
}

export class ApiError extends Error {
    public readonly status: number;
    public readonly code: string;
    public readonly details?: ApiErrorDetail[];

    constructor(status: number, code: string, message: string, details?: ApiErrorDetail[]) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
        this.code = code;
        this.details = details;
    }
}

interface ApiSuccessEnvelope<T> {
    success: true;
    data: T;
}

interface ApiErrorEnvelope {
    success: false;
    error: {
        code: string;
        message: string;
        details?: ApiErrorDetail[];
    };
}

function getApiBaseUrl(): string {
    const raw = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
    return raw.replace(/\/+$/, '');
}

function readCsrfCookie(): string | null {
    if (typeof document === 'undefined') {
        return null;
    }
    const match = document.cookie
        .split(';')
        .map((c) => c.trim())
        .find((c) => c.startsWith('csrf_token='));
    return match ? decodeURIComponent(match.slice('csrf_token='.length)) : null;
}

async function apiRequest<T>(
    path: string,
    options: {
        method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
        body?: unknown;
        query?: Record<string, string | number | boolean | undefined>;
    } = {},
): Promise<T> {
    const method = options.method ?? 'GET';
    const url = new URL(`${getApiBaseUrl()}/api/v1${path}`);

    if (options.query) {
        for (const [key, value] of Object.entries(options.query)) {
            if (value !== undefined && value !== '') {
                url.searchParams.set(key, String(value));
            }
        }
    }

    const headers: Record<string, string> = {};
    if (options.body !== undefined) {
        headers['Content-Type'] = 'application/json';
    }

    if (method !== 'GET') {
        const csrfToken = readCsrfCookie();
        if (csrfToken) {
            headers['X-CSRF-Token'] = csrfToken;
        }
    }

    const response = await fetch(url.toString(), {
        method,
        credentials: 'include',
        headers,
        body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
        cache: 'no-store',
    });

    let parsed: ApiSuccessEnvelope<T> | ApiErrorEnvelope | null = null;
    try {
        parsed = (await response.json()) as ApiSuccessEnvelope<T> | ApiErrorEnvelope;
    } catch {
        // Non-JSON response
    }

    if (!response.ok || !parsed || !parsed.success) {
        const errPayload = parsed && !parsed.success ? parsed.error : null;
        throw new ApiError(
            response.status,
            errPayload?.code || 'REQUEST_FAILED',
            errPayload?.message || `Request failed with status ${response.status}`,
            Array.isArray(errPayload?.details) ? errPayload.details : undefined,
        );
    }

    return parsed.data;
}

export const authApi = {
    register: (input: { name: string; email: string; password: string }) =>
        apiRequest<{ user: PublicUser; accessToken: string }>('/auth/register', {
            method: 'POST',
            body: input,
        }),

    login: (input: { email: string; password: string }) =>
        apiRequest<{ user: PublicUser; accessToken: string }>('/auth/login', {
            method: 'POST',
            body: input,
        }),

    logout: () =>
        apiRequest<{ message: string }>('/auth/logout', {
            method: 'POST',
        }),

    me: () => apiRequest<{ user: PublicUser }>('/auth/me'),
};

export const usersApi = {
    getById: (userId: string) => apiRequest<{ user: PublicUser }>(`/users/${userId}`),
    list: (params: { page?: number; limit?: number } = {}) =>
        apiRequest<{ users: PublicUser[]; pagination: PaginationMeta }>('/users', {
            query: params,
        }),
};

export const booksApi = {
    list: (params: ListBooksParams = {}) =>
        apiRequest<{ books: Book[]; pagination: PaginationMeta }>('/books', {
            query: params as Record<string, string | number | boolean | undefined>,
        }),

    getById: (bookId: string) => apiRequest<{ book: Book }>(`/books/${bookId}`),

    create: (input: BookMutationInput) =>
        apiRequest<{ book: Book }>('/books', {
            method: 'POST',
            body: input,
        }),

    update: (bookId: string, input: Partial<BookMutationInput>) =>
        apiRequest<{ book: Book }>(`/books/${bookId}`, {
            method: 'PATCH',
            body: input,
        }),

    remove: (bookId: string) =>
        apiRequest<{ book: Book }>(`/books/${bookId}`, {
            method: 'DELETE',
        }),
};

export const cartApi = {
    get: () => apiRequest<{ cart: Cart }>('/cart'),

    addItem: (bookId: string, quantity = 1) =>
        apiRequest<{ cart: Cart }>('/cart/items', {
            method: 'POST',
            body: { bookId, quantity },
        }),

    updateItem: (bookId: string, quantity: number) =>
        apiRequest<{ cart: Cart }>(`/cart/items/${bookId}`, {
            method: 'PATCH',
            body: { quantity },
        }),

    removeItem: (bookId: string) =>
        apiRequest<{ cart: Cart }>(`/cart/items/${bookId}`, {
            method: 'DELETE',
        }),

    clear: () =>
        apiRequest<{ cart: Cart }>('/cart', {
            method: 'DELETE',
        }),
};

export const ordersApi = {
    checkout: () =>
        apiRequest<{ order: Order }>('/orders', {
            method: 'POST',
            body: {},
        }),

    listMine: (params: { page?: number; limit?: number; status?: OrderStatus } = {}) =>
        apiRequest<{ orders: Order[]; pagination: PaginationMeta }>('/orders', {
            query: params,
        }),

    listAll: (params: { page?: number; limit?: number; status?: OrderStatus } = {}) =>
        apiRequest<{ orders: Order[]; pagination: PaginationMeta }>('/orders/admin', {
            query: params,
        }),

    getById: (orderId: string) => apiRequest<{ order: Order }>(`/orders/${orderId}`),

    cancel: (orderId: string) =>
        apiRequest<{ order: Order }>(`/orders/${orderId}/cancel`, {
            method: 'POST',
        }),

    updateStatus: (orderId: string, status: 'processing' | 'shipped' | 'delivered' | 'cancelled') =>
        apiRequest<{ order: Order }>(`/orders/${orderId}/status`, {
            method: 'PATCH',
            body: { status },
        }),
};
