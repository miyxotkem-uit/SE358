import { useId, type ReactNode } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export interface FilterBarProps {
  query: string;
  onQueryChange: (query: string) => void;
  onReset?: () => void;
  disabled?: boolean;
  label?: string;
  placeholder?: string;
  children?: ReactNode;
}

export function FilterBar({
  query,
  onQueryChange,
  onReset,
  disabled,
  label = "Tìm kiếm",
  placeholder,
  children,
}: FilterBarProps) {
  const id = useId();
  return (
    <div
      role="search"
      aria-label={label}
      className="flex flex-col gap-4 rounded-xl border bg-background p-4 md:flex-row md:items-end"
    >
      <div className="grid min-w-0 flex-1 gap-2">
        <label htmlFor={id} className="text-sm font-semibold">
          {label}
        </label>
        <Input
          id={id}
          type="search"
          value={query}
          placeholder={placeholder}
          disabled={disabled}
          onValueChange={onQueryChange}
        />
      </div>
      {children}
      {onReset && (
        <Button
          type="button"
          variant="default"
          disabled={disabled}
          onClick={onReset}
        >
          Đặt lại bộ lọc
        </Button>
      )}
    </div>
  );
}
