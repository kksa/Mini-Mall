import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/generated/prisma/client";
import type {
  CategoryWithCount,
  PaginatedResponse,
  ProductListItem,
} from "@/types";

export const PRODUCTS_PAGE_SIZE = 9;

const categoryInclude = {
  category: {
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
    },
  },
} satisfies Prisma.ProductInclude;

export interface ProductListParams {
  search?: string;
  category?: string;
  page?: number;
}

export async function getProductList({
  search,
  category,
  page = 1,
}: ProductListParams = {}): Promise<PaginatedResponse<ProductListItem>> {
  const where: Prisma.ProductWhereInput = { isActive: true };

  if (search) {
    where.OR = [
      { name: { contains: search } },
      { description: { contains: search } },
    ];
  }

  if (category) {
    where.category = { slug: category };
  }

  const total = await prisma.product.count({ where });
  const totalPages = Math.max(1, Math.ceil(total / PRODUCTS_PAGE_SIZE));
  const currentPage = Math.min(Math.max(1, page), totalPages);

  const items = await prisma.product.findMany({
    where,
    include: { ...categoryInclude },
    orderBy: { createdAt: "desc" },
    skip: (currentPage - 1) * PRODUCTS_PAGE_SIZE,
    take: PRODUCTS_PAGE_SIZE,
  });

  return {
    items,
    total,
    page: currentPage,
    pageSize: PRODUCTS_PAGE_SIZE,
    totalPages,
  };
}

export async function getProductById(id: string) {
  return prisma.product.findUnique({
    where: { id },
    include: { ...categoryInclude },
  });
}

export async function getCategoriesWithCount(): Promise<CategoryWithCount[]> {
  const categories = await prisma.category.findMany({
    include: {
      _count: { select: { products: { where: { isActive: true } } } },
    },
    orderBy: { createdAt: "asc" },
  });

  return categories.map(({ _count, ...category }) => ({
    ...category,
    productCount: _count.products,
  }));
}
