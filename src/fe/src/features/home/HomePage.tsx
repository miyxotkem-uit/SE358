import { useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import { CalendarCheck, Compass, HeartHandshake, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ResourceState } from "@/components/shared/ResourceState";
import { ResponsiveImage } from "@/components/shared/ResponsiveImage";
import { paths } from "@/routes/paths";
import { heroImage } from "@/features/campaigns/assets";
import { CampaignSearchForm } from "@/features/campaigns/CampaignSearchForm";
import {
  CampaignGrid,
  CatalogLink,
  CatalogLoadError,
} from "@/features/campaigns/CatalogUI";
import type { PublicDependencies } from "@/features/campaigns/contracts";
import { readSearch } from "@/features/campaigns/search";
import { useResource } from "@/features/campaigns/use-resource";

/** Bố cục public cũ được giữ, dữ liệu nổi bật đi qua CatalogService được inject. */
export default function HomePage({
  dependencies,
}: {
  dependencies: PublicDependencies;
}) {
  const [params] = useSearchParams();
  const load = useCallback(
    (signal: AbortSignal) => dependencies.service.home(signal),
    [dependencies.service],
  );
  const resource = useResource(load, dependencies.refreshKey);
  const steps = [
    {
      icon: Compass,
      title: "Tìm chiến dịch phù hợp",
      description:
        "Khám phá địa điểm, hoạt động và thời gian mà bạn có thể đồng hành.",
    },
    {
      icon: CalendarCheck,
      title: "Chọn ca & đăng ký",
      description:
        "Đăng nhập, chọn ca còn chỗ. Kiểm tra lịch và chờ xác nhận đăng ký.",
    },
    {
      icon: HeartHandshake,
      title: "Sẵn sàng góp sức",
      description: "Đọc hướng dẫn của ca đã xác nhận và đến đúng điểm hẹn.",
    },
  ];
  return (
    <>
      <section
        aria-labelledby="home-title"
        className="pt-9 pb-8 lg:pt-[72px] lg:pb-14"
      >
        <div className="site-container space-y-8">
          <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-6">
            <div className="space-y-6">
              <Badge tone="success">MÙA HÈ 2027 · TUỔI TRẺ VÌ CỘNG ĐỒNG</Badge>
              <h1
                id="home-title"
                className="text-[38px] leading-[1.18] font-bold tracking-[-1px] lg:text-[56px]"
              >
                Cùng nhau tạo nên một mùa hè ý nghĩa
              </h1>
              <p className="text-base leading-relaxed text-muted-foreground lg:text-lg">
                Mang sức trẻ đến những nơi cần bạn. Tìm một chiến dịch phù hợp,
                chọn ca vừa với lịch học và bắt đầu hành trình sẻ chia cùng bạn
                bè.
              </p>
              <div className="flex flex-col gap-3 sm:flex-row">
                <CatalogLink to={paths.campaigns}>
                  Khám phá chiến dịch
                </CatalogLink>
                <CatalogLink to={paths.campaigns} outline>
                  Xem hoạt động
                </CatalogLink>
              </div>
              <div className="flex items-center gap-4 text-[13px] text-muted-foreground">
                <HeartHandshake
                  className="size-[30px] shrink-0 text-brand-strong"
                  aria-hidden="true"
                />
                <p>
                  Dành cho sinh viên Việt Nam. Chọn điều phù hợp, cùng làm điều
                  có ích.
                </p>
              </div>
            </div>
            <figure className="relative overflow-hidden rounded-2xl">
              <ResponsiveImage
                image={heroImage}
                loading="eager"
                fetchPriority="high"
                className="h-[310px] w-full object-cover lg:h-[470px]"
              />
              <figcaption className="absolute bottom-[18px] left-[18px] flex w-[310px] max-w-[calc(100%-36px)] items-center gap-3 rounded-xl bg-background p-4 lg:w-[340px]">
                <MapPin
                  className="size-5 shrink-0 text-brand-strong"
                  aria-hidden="true"
                />
                <div className="space-y-1">
                  <p className="text-sm font-bold">
                    Một bàn tay. Thêm một mầm xanh.
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Hẹn bạn tại Cần Giờ, tháng 7 này.
                  </p>
                </div>
              </figcaption>
            </figure>
          </div>
          <CampaignSearchForm
            key={params.toString()}
            initialValues={readSearch(params, true)}
          />
        </div>
      </section>
      <section
        aria-labelledby="featured-title"
        className="bg-surface py-10 lg:py-[72px]"
      >
        <div className="site-container space-y-7">
          <div className="flex flex-col items-start gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="space-y-2">
              <p className="text-xs font-bold text-brand-strong">
                ĐIỂM HẸN MÙA HÈ
              </p>
              <h2
                id="featured-title"
                className="text-[28px] font-bold lg:text-[34px]"
              >
                Chọn nơi bạn muốn góp sức
              </h2>
              {resource.status === "ready" && (
                <p className="text-base text-muted-foreground">
                  {resource.value!.featured.length} chiến dịch nổi bật trong{" "}
                  {resource.value!.totalOpen} chiến dịch đang mở đăng ký.
                </p>
              )}
            </div>
            <CatalogLink to={paths.campaigns} outline>
              Xem tất cả chiến dịch
            </CatalogLink>
          </div>
          {resource.status === "loading" ? (
            <ResourceState status="loading" />
          ) : resource.status === "error" ? (
            <CatalogLoadError error={resource.error} retry={resource.retry} />
          ) : resource.value!.featured.length ? (
            <CampaignGrid home items={resource.value!.featured} />
          ) : (
            <ResourceState
              status="empty"
              message="Chưa có chiến dịch nổi bật. Bạn có thể quay lại sau."
            />
          )}
        </div>
      </section>
      <section
        id="huong-dan-tham-gia"
        aria-labelledby="steps-title"
        className="py-12 lg:py-[72px]"
      >
        <div className="site-container space-y-9">
          <div className="space-y-2.5">
            <p className="text-xs font-bold text-brand-strong">
              BẮT ĐẦU THẬT ĐƠN GIẢN
            </p>
            <h2
              id="steps-title"
              className="text-[28px] font-bold lg:text-[34px]"
            >
              Hành trình của bạn, chỉ ba bước
            </h2>
            <p className="text-base text-muted-foreground">
              Không cần có sẵn kinh nghiệm. Chỉ cần bạn sẵn lòng.
            </p>
          </div>
          <ol className="grid gap-8 lg:grid-cols-3">
            {steps.map(({ icon: Icon, title, description }, index) => (
              <li key={title} className="space-y-4 rounded-2xl bg-surface p-6">
                <div className="flex items-center justify-between">
                  <span className="flex size-12 items-center justify-center rounded-xl bg-secondary text-brand-strong">
                    <Icon className="size-[26px]" aria-hidden="true" />
                  </span>
                  <span
                    className="text-[28px] font-bold text-muted-foreground"
                    aria-hidden="true"
                  >
                    0{index + 1}
                  </span>
                </div>
                <h3 className="text-xl font-bold">{title}</h3>
                <p className="text-muted-foreground">{description}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <section
        aria-labelledby="invitation-title"
        className="bg-secondary py-10 lg:py-14"
      >
        <div className="site-container flex flex-col gap-7 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2.5">
            <h2
              id="invitation-title"
              className="text-[25px] font-bold lg:text-[32px]"
            >
              Mùa hè này, bạn muốn kể câu chuyện gì?
            </h2>
            <p className="text-base text-muted-foreground">
              Bắt đầu từ một ca tình nguyện nhỏ. Mang về những kết nối thật.
            </p>
          </div>
          <CatalogLink to={paths.campaigns}>Tìm hành trình của tôi</CatalogLink>
        </div>
      </section>
    </>
  );
}
