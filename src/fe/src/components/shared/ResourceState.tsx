import { LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface ResourceStateProps {
  status: "loading" | "error" | "empty" | "no-results" | "forbidden";
  message?: string;
  onRetry?: () => void;
  onReset?: () => void;
  onBack?: () => void;
}

export function ResourceState({
  status,
  message,
  onRetry,
  onReset,
  onBack,
}: ResourceStateProps) {
  const titles = {
    loading: "Đang tải dữ liệu…",
    error: "Chưa tải được dữ liệu",
    empty: "Chưa có dữ liệu",
    "no-results": "Không có kết quả phù hợp",
    forbidden: "Bạn không có quyền truy cập",
  };
  return (
    <div
      role={status === "error" ? "alert" : "status"}
      aria-busy={status === "loading"}
      className="flex flex-col items-center gap-4 rounded-xl border bg-background px-5 py-12 text-center"
    >
      {status === "loading" && (
        <LoaderCircle
          aria-hidden="true"
          className="size-6 animate-spin text-brand-strong motion-reduce:animate-none"
        />
      )}
      <p className="font-semibold">{titles[status]}</p>
      {message && <p className="max-w-lg text-muted-foreground">{message}</p>}
      {status === "error" && onRetry && (
        <Button type="button" variant="outline" onClick={onRetry}>
          Thử lại
        </Button>
      )}
      {status === "no-results" && onReset && (
        <Button type="button" variant="default" onClick={onReset}>
          Đặt lại bộ lọc
        </Button>
      )}
      {status === "forbidden" && onBack && (
        <Button type="button" variant="outline" onClick={onBack}>
          Quay lại
        </Button>
      )}
    </div>
  );
}
