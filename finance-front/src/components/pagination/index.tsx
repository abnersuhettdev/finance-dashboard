'use client';

import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination';

interface PaginationComponentProps {
  currentPage: number;
  totalPages: number;
  loading: boolean;
  onPageChange: (page: number) => void;
}

export const PaginationComponent = ({
  currentPage,
  totalPages,
  loading,
  onPageChange,
}: PaginationComponentProps) => {
  const getPageNumbers = () => {
    const delta = 2;
    const range: number[] = [];
    for (
      let i = Math.max(2, currentPage - delta);
      i <= Math.min(totalPages - 1, currentPage + delta);
      i++
    ) {
      range.push(i);
    }
    return range;
  };

  const pages = getPageNumbers();

  return (
    <Pagination className="flex justify-end">
      <PaginationPrevious
        className={`${
          currentPage === 1 || loading ? 'pointer-events-none opacity-50' : ''
        } cursor-pointer`}
        onClick={() => {
          if (currentPage === 1 || loading) return;
          onPageChange(currentPage - 1);
        }}
      />
      <PaginationContent>
        <PaginationItem>
          <PaginationLink
            isActive={currentPage === 1}
            onClick={() => !loading && onPageChange(1)}
          >
            1
          </PaginationLink>
        </PaginationItem>

        {pages[0] > 2 && <PaginationEllipsis />}

        {pages.map((page) => (
          <PaginationItem key={page}>
            <PaginationLink
              isActive={page === currentPage}
              onClick={() => !loading && onPageChange(page)}
            >
              {page}
            </PaginationLink>
          </PaginationItem>
        ))}

        {pages[pages.length - 1] < totalPages - 1 && <PaginationEllipsis />}

        {totalPages > 1 && (
          <PaginationItem>
            <PaginationLink
              isActive={currentPage === totalPages}
              onClick={() => !loading && onPageChange(totalPages)}
            >
              {totalPages}
            </PaginationLink>
          </PaginationItem>
        )}
      </PaginationContent>

      <PaginationNext
        className={`${
          currentPage >= totalPages || loading
            ? 'pointer-events-none opacity-50'
            : ''
        } cursor-pointer`}
        onClick={() => {
          if (currentPage === totalPages || loading) return;
          onPageChange(currentPage + 1);
        }}
      />
    </Pagination>
  );
};
