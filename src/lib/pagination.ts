type PaginationOptions = {
  pageSize?: number;
  maxPageSize?: number;
};

type PaginationParams = {
  page: number;
  pageSize: number;
  skip: number;
  limit: number;
};

export function getPaginationParams(
  request: Request,
  options: PaginationOptions = {}
): PaginationParams {
  const url = new URL(request.url);
  const defaultPageSize = options.pageSize ?? 20;
  const maxPageSize = options.maxPageSize ?? 50;

  const rawPage = Number(url.searchParams.get("page") ?? "1");
  const rawPageSize = Number(url.searchParams.get("pageSize") ?? defaultPageSize);

  const page = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1;
  const pageSize = Math.min(
    maxPageSize,
    Number.isFinite(rawPageSize) && rawPageSize > 0 ? rawPageSize : defaultPageSize
  );

  return {
    page,
    pageSize,
    skip: (page - 1) * pageSize,
    limit: pageSize + 1,
  };
}
