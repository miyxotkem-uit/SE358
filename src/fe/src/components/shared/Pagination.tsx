import { Button } from "@/components/ui/button";

export interface PaginationProps {
  page: number;
  pageSize: number;
  totalItems: number;
  onPageChange: (page: number) => void;
  disabled?: boolean;
  label?: string;
}

/** page bắt đầu từ 1; bên gọi reset về 1 khi đổi filter và cung cấp tổng toàn bộ kết quả. */
export function Pagination({
  page,
  pageSize,
  totalItems,
  onPageChange,
  disabled,
  label = "Phân trang",
}: PaginationProps) {
  const pageCount = Math.max(1, Math.ceil(totalItems / pageSize));
  if (page > pageCount || page < 1) {
    return (
      <nav
        aria-label={label}
        className="flex flex-wrap items-center gap-4 py-4"
      >
        <p role="status">Trang này không còn kết quả.</p>
        <Button
          type="button"
          variant="outline"
          disabled={disabled}
          onClick={() => onPageChange(1)}
        >
          Về trang đầu
        </Button>
      </nav>
    );
  }
  const from = totalItems === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, totalItems);
  return (
    <nav
      aria-label={label}
      className="flex flex-col items-center justify-between gap-4 py-4 sm:flex-row"
    >
      <p role="status" className="text-sm text-muted-foreground">
        Hiển thị {from}–{to} trong {totalItems} kết quả
      </p>
      <div className="flex items-center gap-3">
        <Button
          type="button"
          variant="outline"
          disabled={disabled || page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          Trước
        </Button>
        <span aria-current="page" className="text-sm">
          Trang {page}/{pageCount}
        </span>
        <Button
          type="button"
          variant="outline"
          disabled={disabled || page >= pageCount}
          onClick={() => onPageChange(page + 1)}
        >
          Sau
        </Button>
      </div>
    </nav>
  );
}
