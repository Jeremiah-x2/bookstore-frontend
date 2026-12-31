export type UserRole = 'customer' | 'admin';

export interface PublicUser {
    id: string;
    name: string;
    email: string;
    role: UserRole;
    createdAt?: string;
    updatedAt?: string;
}

export interface PaginationMeta {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
}

export interface Book {
    id: string;
    title: string;
    author: string;
    description: string;
    genre: string;
    isbn: string | null;
    publisher: string | null;
    publicationDate: string | null;
    language: string;
    price: number;
    stockQuantity: number;
    imageUrl: string | null;
    createdAt: string;
    updatedAt: string;
}

export interface ListBooksParams {
    page?: number;
    limit?: number;
    search?: string;
    genre?: string;
    author?: string;
    language?: string;
    minPrice?: number;
    maxPrice?: number;
    inStock?: boolean;
    sortBy?: 'createdAt' | 'price' | 'title' | 'author';
    sortOrder?: 'asc' | 'desc';
}

export interface BookMutationInput {
    title: string;
    author: string;
    description?: string;
    genre?: string;
    isbn?: string | null;
    publisher?: string | null;
    publicationDate?: string | null;
    language?: string;
    price: number;
    stockQuantity: number;
    imageUrl?: string | null;
}

export interface CartItem {
    id: string;
    bookId: string;
    title: string;
    author: string;
    price: number;
    stockQuantity: number;
    imageUrl: string | null;
    quantity: number;
    lineTotal: number;
    createdAt: string;
    updatedAt: string;
}

export interface Cart {
    id: string;
    userId: string;
    items: CartItem[];
    itemCount: number;
    subtotal: number;
    createdAt: string;
    updatedAt: string;
}

export type OrderStatus =
    | 'pending'
    | 'paid'
    | 'processing'
    | 'shipped'
    | 'delivered'
    | 'cancelled';

export type PaymentStatus = 'pending' | 'succeeded' | 'failed' | 'refunded';

export interface OrderItem {
    id: string;
    orderId: string;
    bookId: string | null;
    titleSnapshot: string;
    unitPrice: number;
    quantity: number;
    subtotal: number;
}

export interface OrderPayment {
    id: string;
    orderId: string;
    provider: string;
    providerReference: string | null;
    amount: number;
    status: PaymentStatus;
    createdAt: string;
    updatedAt: string;
}

export interface Order {
    id: string;
    userId: string;
    status: OrderStatus;
    subtotal: number;
    totalAmount: number;
    items: OrderItem[];
    payment: OrderPayment | null;
    createdAt: string;
    updatedAt: string;
}
