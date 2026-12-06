import { useCallback, useId } from "react";
import { ImagePlus } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface ImagePickerProps {
  currentImage?: string | null;
  selectedFile: File | null;
  onFileChange: (file: File | null) => void;
  onRemoveCurrentImage?: () => void;
  disabled?: boolean;
  error?: string;
  label?: string;
  accept?: string;
}

function FilePreview({ file }: { file: File }) {
  // React 19 gọi cleanup khi ref đổi hoặc unmount, kể cả StrictMode.
  const previewRef = useCallback(
    (element: HTMLImageElement | null) => {
      if (!element) return;
      const url = URL.createObjectURL(file);
      element.src = url;
      return () => URL.revokeObjectURL(url);
    },
    [file],
  );
  return (
    <img
      ref={previewRef}
      alt={`Xem trước: ${file.name}`}
      className="h-48 w-full object-cover"
    />
  );
}

export function ImagePicker({
  currentImage,
  selectedFile,
  onFileChange,
  onRemoveCurrentImage,
  disabled = false,
  error,
  label = "Ảnh chiến dịch",
  accept = "image/*",
}: ImagePickerProps) {
  const id = useId();
  return (
    <div className="grid min-w-0 gap-3">
      <label htmlFor={id} className="font-semibold">
        {label}
      </label>
      <div className="overflow-hidden rounded-xl border bg-surface">
        {selectedFile ? (
          <FilePreview file={selectedFile} />
        ) : currentImage ? (
          <img
            src={currentImage}
            alt="Ảnh chiến dịch hiện tại"
            className="h-48 w-full object-cover"
          />
        ) : (
          <div className="flex h-48 flex-col items-center justify-center gap-2 text-muted-foreground">
            <ImagePlus aria-hidden="true" className="size-8" />
            <span>Chưa có ảnh</span>
          </div>
        )}
      </div>
      <input
        id={id}
        type="file"
        accept={accept}
        disabled={disabled}
        aria-invalid={!!error}
        aria-describedby={`${id}-help${error ? ` ${id}-error` : ""}`}
        className="min-h-11 w-full min-w-0 rounded-lg text-sm file:mr-3 file:min-h-11 file:rounded-lg file:border file:bg-background file:px-4 file:font-medium disabled:opacity-50"
        onChange={(event) => {
          const file = event.currentTarget.files?.[0];
          if (file) onFileChange(file);
          // Cho phép chọn lại cùng tệp sau khi bỏ chọn; hủy chooser giữ nguyên input controlled.
          event.currentTarget.value = "";
        }}
      />
      <p id={`${id}-help`} className="text-sm text-muted-foreground">
        JPEG, PNG hoặc WebP, tối đa 1 MB. Ảnh được lưu khi bấm lưu chiến dịch.
      </p>
      {selectedFile && (
        <p role="status" className="text-sm wrap-anywhere">
          Đã chọn: {selectedFile.name}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      {selectedFile ? (
        <Button
          type="button"
          variant="outline"
          disabled={disabled}
          className="justify-self-start"
          onClick={() => onFileChange(null)}
        >
          Bỏ ảnh đã chọn
        </Button>
      ) : currentImage && onRemoveCurrentImage ? (
        <Button
          type="button"
          variant="outline"
          disabled={disabled}
          className="justify-self-start"
          onClick={onRemoveCurrentImage}
        >
          Bỏ ảnh hiện tại
        </Button>
      ) : null}
    </div>
  );
}
