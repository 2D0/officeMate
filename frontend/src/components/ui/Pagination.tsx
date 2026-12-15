import { Button, LinkButton } from "@/components/ui/Button";

export interface PaginationProps {
  label: string;
  page: number;
  pageCount: number;
  pathOfPage: (page: number) => string;
  previous: string;
  next: string;
}

export function Pagination({ label, page, pageCount, pathOfPage, previous, next }: PaginationProps) {
  if (pageCount <= 1) return null;
  return (
    <nav data-slot="pagination" aria-label={label} className="flex w-full items-center justify-between gap-inner">
      {page > 1 ? <LinkButton to={pathOfPage(page - 1)}>{previous}</LinkButton> : <Button disabled>{previous}</Button>}
      <p className="text-label text-ink-soft">
        {page} / {pageCount}
      </p>
      {page < pageCount ? <LinkButton to={pathOfPage(page + 1)}>{next}</LinkButton> : <Button disabled>{next}</Button>}
    </nav>
  );
}
