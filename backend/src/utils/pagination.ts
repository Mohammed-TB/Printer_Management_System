export interface PaginationInput {
  page?: number;
  limit?: number;
}

export interface PaginationResult {
  page: number;
  limit: number;
  skip: number;
}

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

/**
 * يوحّد قيم page/limit ويحسب skip.
 * - page: 1 على الأقل
 * - limit: بين 1 و 100
 */
export function normalizePagination(input: PaginationInput): PaginationResult {
  const page = Math.max(DEFAULT_PAGE, Math.floor(input.page ?? DEFAULT_PAGE));
  const limit = Math.min(
    MAX_LIMIT,
    Math.max(1, Math.floor(input.limit ?? DEFAULT_LIMIT)),
  );
  return { page, limit, skip: (page - 1) * limit };
}
