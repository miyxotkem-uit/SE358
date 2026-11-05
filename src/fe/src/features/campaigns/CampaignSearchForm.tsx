import { useId, useState, type FormEvent } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Popover } from "@base-ui/react/popover";
import { CalendarDays, ChevronDown, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { paths } from "@/routes/paths";
import type { CampaignSearch } from "./contracts";
import { searchParams, validateSearch } from "./search";

export function CampaignSearchForm({
  initialValues,
  showAvailability = false,
}: {
  initialValues: CampaignSearch;
  showAvailability?: boolean;
}) {
  const id = useId();
  const navigate = useNavigate();
  const location = useLocation();
  const [values, setValues] = useState(initialValues);
  const [dateOpen, setDateOpen] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>(() =>
    validateSearch(initialValues),
  );
  const dateLabel =
    values.from || values.to
      ? `${values.from ? values.from.split("-").reverse().join("/") : "Từ ngày"} – ${values.to ? values.to.split("-").reverse().join("/") : "Đến ngày"}`
      : "Chọn khoảng ngày";
  const update = (key: keyof CampaignSearch, value: string | boolean) => {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors({});
  };
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const issues = validateSearch(values);
    setErrors(issues);
    if (Object.keys(issues).length) {
      setDateOpen(true);
      return;
    }
    const params = searchParams({ ...values, page: 1 });
    if (location.pathname === paths.home)
      navigate(`${paths.home}?${params}`, { replace: true });
    navigate(`${paths.campaigns}?${params}`);
  }
  return (
    <form
      aria-label="Tìm chiến dịch"
      onSubmit={submit}
      noValidate
      className="rounded-2xl border bg-background p-4 shadow-sm lg:p-5"
    >
      <div
        className={`grid items-center gap-3 ${showAvailability ? "lg:grid-cols-[minmax(0,1fr)_280px_190px_125px]" : "lg:grid-cols-[minmax(0,1fr)_300px_162px]"}`}
      >
        <div className="relative min-w-0">
          <label className="sr-only" htmlFor={`${id}-q`}>
            Tên chiến dịch hoặc địa điểm
          </label>
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-4 left-3.5 size-5 text-muted-foreground"
          />
          <Input
            id={`${id}-q`}
            type="search"
            name="q"
            value={values.q}
            onValueChange={(value) => update("q", value)}
            placeholder={
              showAvailability
                ? "Tìm theo tên hoặc địa điểm"
                : "Tên chiến dịch, địa điểm..."
            }
            className="pl-11"
          />
        </div>
        <Popover.Root open={dateOpen} onOpenChange={setDateOpen}>
          <Popover.Trigger
            render={<Button variant="outline" />}
            aria-label={`Khoảng ngày: ${dateLabel}`}
            className="h-[50px] w-full justify-start gap-2 px-3.5 font-normal text-muted-foreground"
          >
            <CalendarDays aria-hidden="true" className="size-5" />
            <span className="min-w-0 flex-1 truncate text-left text-xs">
              {dateLabel}
            </span>
            <ChevronDown aria-hidden="true" className="size-4" />
          </Popover.Trigger>
          <Popover.Portal>
            <Popover.Positioner sideOffset={8} align="end" className="z-30">
              <Popover.Popup className="w-80 max-w-[calc(100vw-40px)] space-y-4 rounded-xl border bg-background p-5 shadow-lg outline-none">
                <Popover.Title className="font-semibold">
                  Thời gian chiến dịch
                </Popover.Title>
                <Popover.Description className="text-xs text-muted-foreground">
                  Tìm chiến dịch diễn ra trong khoảng ngày đã chọn.
                </Popover.Description>
                {(
                  [
                    ["from", "Từ ngày"],
                    ["to", "Đến ngày"],
                  ] as const
                ).map(([key, label]) => (
                  <div key={key} className="space-y-1">
                    <label htmlFor={`${id}-${key}`}>{label}</label>
                    <Input
                      id={`${id}-${key}`}
                      type="date"
                      value={values[key]}
                      onValueChange={(value) => update(key, value)}
                      aria-invalid={!!errors[key]}
                      aria-describedby={
                        errors[key] ? `${id}-${key}-error` : undefined
                      }
                    />
                    {errors[key] && (
                      <p
                        id={`${id}-${key}-error`}
                        role="alert"
                        className="text-xs text-destructive"
                      >
                        {errors[key]}
                      </p>
                    )}
                  </div>
                ))}
                <div className="flex justify-between gap-2">
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => {
                      setValues((current) => ({
                        ...current,
                        from: "",
                        to: "",
                      }));
                      setErrors({});
                    }}
                  >
                    Xóa ngày
                  </Button>
                  <Popover.Close
                    render={<Button type="button" variant="outline" />}
                  >
                    Áp dụng
                  </Popover.Close>
                </div>
              </Popover.Popup>
            </Popover.Positioner>
          </Popover.Portal>
        </Popover.Root>
        {showAvailability && (
          <label className="flex min-h-[50px] cursor-pointer items-center gap-2 rounded-lg border px-3 text-muted-foreground">
            <input
              type="checkbox"
              checked={values.availableOnly}
              onChange={(event) =>
                update("availableOnly", event.target.checked)
              }
              className="size-4 accent-primary"
            />
            Còn chỗ, còn hạn
          </label>
        )}
        <Button type="submit" className="w-full font-bold">
          <Search aria-hidden="true" className="size-[18px]" />
          {showAvailability ? "Tìm kiếm" : "Tìm chiến dịch"}
        </Button>
      </div>
    </form>
  );
}
