import { Sprout } from "lucide-react";
import { Link } from "react-router-dom";
import { paths } from "@/routes/paths";

export function Brand({ coordinator = false }: { coordinator?: boolean }) {
  return (
    <Link
      to={paths.home}
      aria-label="Mùa Hè Xanh — Trang chủ"
      className="inline-flex shrink-0 items-center gap-2.5"
    >
      <span
        className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-white"
        aria-hidden="true"
      >
        <Sprout size={25} />
      </span>
      <span className="flex flex-col leading-none">
        <span className="text-[17px] leading-[21px] font-bold whitespace-nowrap lg:text-[19px] lg:leading-[23px]">
          Mùa Hè Xanh
        </span>
        <span className="text-[10px] leading-3 whitespace-nowrap text-muted-foreground lg:hidden">
          {coordinator ? "KHÔNG GIAN ĐIỀU PHỐI" : "CỔNG THÔNG TIN"}
        </span>
        <span className="hidden text-[10px] leading-3 font-medium whitespace-nowrap text-muted-foreground lg:block">
          CỔNG THÔNG TIN TÌNH NGUYỆN
        </span>
      </span>
    </Link>
  );
}
