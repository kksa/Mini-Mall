export interface SafeUser {
  id: string;
  email: string;
  name: string;
  role: string;
}

export interface CartWithItems {
  id: string;
  userId: string | null;
  sessionId: string | null;
  items: CartItemWithProduct[];
}

export interface CartItemWithProduct {
  id: string;
  cartId: string;
  productId: string;
  quantity: number;
  product: {
    id: string;
    name: string;
    price: number;
    images: string;
    stock: number;
    isActive: boolean;
  };
}

export interface OrderWithItems {
  id: string;
  orderNo: string;
  userId: string;
  status: string;
  totalAmount: number;
  receiverName: string;
  receiverPhone: string;
  receiverAddress: string;
  paymentMethod: string;
  paidAt: Date | null;
  transactionNo: string | null;
  cancelReason: string | null;
  items: OrderItemDTO[];
  user?: { name: string; email: string };
  createdAt: Date;
  updatedAt: Date;
}

export interface OrderItemDTO {
  id: string;
  productId: string;
  productName: string;
  productImage: string;
  price: number;
  quantity: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface CategoryDTO {
  id: string;
  name: string;
  slug: string | null;
  description: string | null;
}

export interface ProductListItem {
  id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  images: string;
  isActive: boolean;
  category: CategoryDTO;
}

export interface CategoryWithCount extends CategoryDTO {
  productCount: number;
}
