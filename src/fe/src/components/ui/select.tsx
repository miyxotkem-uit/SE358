import { Select as SelectPrimitive } from "@base-ui/react/select";
import { Check, ChevronDown } from "lucide-react";
import type { Ref } from "react";
import { cn } from "@/lib/utils";

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps {
  id?: string;
  name?: string;
  value: string | null;
  onValueChange: (value: string | null) => void;
  options: readonly SelectOption[];
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
  readOnly?: boolean;
  className?: string;
  ref?: Ref<HTMLButtonElement>;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean;
}

export function Select({
  options,
  value,
  onValueChange,
  placeholder = "Chọn một mục",
  disabled,
  required,
  readOnly,
  name,
  id,
  className,
  ref,
  ...aria
}: SelectProps) {
  return (
    <SelectPrimitive.Root<string>
      items={options}
      value={value}
      onValueChange={onValueChange}
      name={name}
      id={id}
      disabled={disabled}
      required={required}
      readOnly={readOnly}
    >
      <SelectPrimitive.Trigger
        ref={ref}
        className={cn(
          "flex min-h-[50px] w-full min-w-0 items-center justify-between gap-3 rounded-lg border bg-background px-4 text-left text-sm disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive",
          className,
        )}
        {...aria}
      >
        <SelectPrimitive.Value
          placeholder={placeholder}
          className="min-w-0 truncate data-placeholder:text-muted-foreground"
        />
        <SelectPrimitive.Icon>
          <ChevronDown className="size-4" />
        </SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>
      <SelectPrimitive.Portal>
        <SelectPrimitive.Positioner
          sideOffset={6}
          alignItemWithTrigger={false}
          className="z-[60] outline-none"
        >
          <SelectPrimitive.Popup className="max-h-[min(320px,var(--available-height))] w-[var(--anchor-width)] min-w-40 overflow-y-auto rounded-lg border bg-background p-1 shadow-lg outline-none">
            <SelectPrimitive.List>
              {options.map((option) => (
                <SelectPrimitive.Item
                  key={option.value}
                  value={option.value}
                  disabled={option.disabled}
                  className="flex min-h-11 cursor-pointer items-center gap-2 rounded-md px-3 py-2 wrap-anywhere outline-none data-highlighted:bg-secondary data-disabled:pointer-events-none data-disabled:opacity-50"
                >
                  <SelectPrimitive.ItemIndicator className="flex size-4 shrink-0">
                    <Check className="size-4" />
                  </SelectPrimitive.ItemIndicator>
                  <SelectPrimitive.ItemText>
                    {option.label}
                  </SelectPrimitive.ItemText>
                </SelectPrimitive.Item>
              ))}
            </SelectPrimitive.List>
          </SelectPrimitive.Popup>
        </SelectPrimitive.Positioner>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  );
}
