import { useId, useState, type ComponentProps } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export function AuthField({
  label,
  error,
  hint,
  type,
  ...props
}: ComponentProps<typeof Input> & {
  label: string;
  error?: string;
  hint?: string;
}) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  const password = type === "password";
  return (
    <Field invalid={Boolean(error)}>
      <FieldLabel htmlFor={id} className="font-bold">
        {label}
      </FieldLabel>
      <div className="relative">
        <Input
          {...props}
          id={id}
          type={password && visible ? "text" : type}
          aria-invalid={Boolean(error)}
          aria-describedby={
            error ? `${id}-error` : hint ? `${id}-hint` : undefined
          }
          className={password ? "rounded-md pr-14" : "rounded-md"}
        />
        {password && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="absolute top-0.5 right-1 text-muted-foreground"
            aria-label={`${visible ? "Ẩn" : "Hiện"} ${label.toLowerCase()}`}
            aria-pressed={visible}
            onClick={() => setVisible(!visible)}
          >
            {visible ? (
              <Eye className="size-[18px]" />
            ) : (
              <EyeOff className="size-[18px]" />
            )}
          </Button>
        )}
      </div>
      {error ? (
        <p id={`${id}-error`} className="text-sm text-destructive">
          {error}
        </p>
      ) : (
        hint && (
          <FieldDescription id={`${id}-hint`} className="text-xs">
            {hint}
          </FieldDescription>
        )
      )}
    </Field>
  );
}
