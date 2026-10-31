import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from "@/components/ui/dialog";

export interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  pending?: boolean;
  /** Giữ dialog khi command chưa rõ kết quả, vẫn cho phép nút kiểm tra. */
  dismissible?: boolean;
  destructive?: boolean;
  error?: string;
  children?: ReactNode;
  onConfirm: () => void;
}

/** Bên gọi quản lý kết quả command; component không tự gửi hoặc tự coi là thành công. */
export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = "Xác nhận",
  cancelLabel = "Quay lại",
  pending = false,
  dismissible = true,
  destructive = false,
  error,
  children,
  onConfirm,
}: ConfirmDialogProps) {
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!pending && dismissible) onOpenChange(next);
      }}
    >
      <DialogContent showCloseButton={!pending && dismissible}>
        <DialogTitle className="pr-7 text-xl font-bold">{title}</DialogTitle>
        <DialogDescription className="mt-3 text-muted-foreground">
          {description}
        </DialogDescription>
        {children}
        {error && (
          <p role="alert" className="mt-4 text-destructive">
            {error}
          </p>
        )}
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            disabled={pending || !dismissible}
            onClick={() => onOpenChange(false)}
          >
            {cancelLabel}
          </Button>
          <Button
            type="button"
            variant={destructive ? "destructive" : "default"}
            loading={pending}
            loadingText="Đang xử lý…"
            onClick={onConfirm}
          >
            {confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
