import { useState, type ReactNode } from "react";
import SiteLayout from "@/components/layout/SiteLayout";
import AuthLayout from "@/components/layout/AuthLayout";
import { CoordinatorLayout } from "@/components/layout/CoordinatorLayout";
import type { HeaderNavigationItem } from "@/components/layout/layout-types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Field,
  FieldLabel,
  FieldDescription,
  FieldError,
} from "@/components/ui/field";
import { Select } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { ResourceState } from "@/components/shared/ResourceState";
import { FilterBar } from "@/components/shared/FilterBar";
import { Pagination } from "@/components/shared/Pagination";
import { ResponsiveDataTable } from "@/components/shared/ResponsiveDataTable";
import { ImagePicker } from "@/components/shared/ImagePicker";
import { CampaignCard } from "@/components/shared/CampaignCard";
import { ShiftCard } from "@/components/shared/ShiftCard";
import sampleImage from "@/assets/hero.png";
import { Link } from "react-router-dom";
import { paths } from "@/routes/paths";

type Preview = "public" | "coordinator" | "primary" | "auth";
const previewOptions: { value: Preview; label: string }[] = [
  { value: "public", label: "Mẫu công khai" },
  { value: "coordinator", label: "Mẫu ĐPV" },
  { value: "primary", label: "Mẫu ĐPV chính" },
  { value: "auth", label: "Mẫu Auth" },
];
const sampleRows = Array.from({ length: 7 }, (_, index) => ({
  id: `row-${index + 1}`,
  name: `Mẫu ${String(index + 1).padStart(2, "0")}`,
  state: index % 2 ? "Cần kiểm tra" : "Sẵn sàng",
}));

function Section({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="space-y-5 rounded-2xl border bg-background p-5 sm:p-7"
    >
      <h2 id={`${id}-title`} className="text-xl font-bold">
        {title}
      </h2>
      {children}
    </section>
  );
}

export default function FoundationPage() {
  const [preview, setPreview] = useState<Preview>("public");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [category, setCategory] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [dialogError, setDialogError] = useState<string>();
  const [feedback, setFeedback] = useState("");
  const filteredRows = sampleRows.filter((row) =>
    row.name.toLowerCase().includes(query.toLowerCase()),
  );
  const rows = filteredRows.slice((page - 1) * 3, page * 3);
  const navigation: HeaderNavigationItem[] = [
    {
      id: "home",
      label: "Trang chủ",
      to: `${paths.components}#primitives`,
      active: preview === "public",
    },
    ...(preview === "coordinator" || preview === "primary"
      ? [
          {
            id: "campaigns",
            label:
              preview === "primary"
                ? "Chiến dịch quản lý"
                : "Chiến dịch được giao",
            to: `${paths.components}#cards`,
            active: false,
          },
        ]
      : []),
    ...(preview === "primary"
      ? [
          {
            id: "admin",
            label: "Quản trị điều phối",
            to: `${paths.components}#forms`,
            active: true,
          },
        ]
      : []),
  ];
  const content = (
    <>
      <div className="space-y-4">
        <Badge tone="info">Dành cho phát triển · Không kết nối API</Badge>
        <h1 className="text-3xl font-bold">Bộ component dùng chung</h1>
        <Link
          to={paths.home}
          className="inline-block py-2 font-semibold text-brand-strong underline"
        >
          Kiểm router các HM
        </Link>
        <p className="max-w-3xl text-muted-foreground">
          Kiểm bố cục, trạng thái và callback trước khi triển khai HM1–HM6. Dữ
          liệu dưới đây chỉ là minh họa component.
        </p>
        <div
          role="group"
          aria-label="Chọn mẫu layout"
          className="flex flex-wrap gap-2"
        >
          {previewOptions.map((option) => (
            <Button
              key={option.value}
              type="button"
              variant={preview === option.value ? "default" : "outline"}
              aria-pressed={preview === option.value}
              onClick={() => setPreview(option.value)}
            >
              {option.label}
            </Button>
          ))}
        </div>
      </div>

      <Section id="primitives" title="Nút và nhãn trạng thái">
        <div className="flex flex-wrap gap-3">
          <Button onClick={() => setFeedback("Đã nhận callback nút chính.")}>
            Nút chính
          </Button>
          <Button
            variant="outline"
            onClick={() => setFeedback("Đã nhận callback nút phụ.")}
          >
            Nút phụ
          </Button>
          <Button disabled>Nút bị khóa</Button>
          <Button loading loadingText="Đang xử lý…">
            Lưu
          </Button>
          <Button
            variant="default"
            onClick={() => {
              setDialogError(undefined);
              setDialogOpen(true);
            }}
          >
            Mở xác nhận
          </Button>
        </div>
        <div className="flex flex-wrap gap-3">
          <Badge tone="success">Thành công</Badge>
          <Badge tone="warning">Cần kiểm tra</Badge>
          <Badge tone="danger">Bị từ chối</Badge>
          <Badge tone="neutral">Chưa xử lý</Badge>
        </div>
        <p role="status" className="min-h-6 text-sm text-brand-strong">
          {feedback}
        </p>
      </Section>

      <Section id="forms" title="Trường nhập và hộp thoại">
        <div className="grid gap-6 md:grid-cols-2">
          <Field name="sample-name">
            <FieldLabel>Tên minh họa</FieldLabel>
            <Input placeholder="Nhập nội dung" />
            <FieldDescription>
              Label và mô tả được liên kết với trường nhập.
            </FieldDescription>
          </Field>
          <Field name="sample-error" invalid>
            <FieldLabel>Trường có lỗi</FieldLabel>
            <Input defaultValue="" aria-invalid />
            <FieldError match>Vui lòng kiểm tra thông tin.</FieldError>
          </Field>
          <div className="space-y-2">
            <label htmlFor="sample-select" className="font-semibold">
              Nhóm minh họa
            </label>
            <Select
              id="sample-select"
              value={category}
              onValueChange={setCategory}
              options={[
                { value: "one", label: "Nhóm thứ nhất" },
                { value: "two", label: "Nhóm thứ hai" },
                {
                  value: "locked",
                  label: "Nhóm chưa khả dụng",
                  disabled: true,
                },
              ]}
            />
          </div>
          <Field name="sample-disabled" disabled>
            <FieldLabel>Trường bị khóa</FieldLabel>
            <Input value="Chỉ xem" readOnly disabled />
          </Field>
        </div>
        <ConfirmDialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          title="Xác nhận thao tác minh họa"
          description="Mẫu hộp thoại xác nhận. Không gửi yêu cầu lưu hoặc xóa dữ liệu."
          confirmLabel="Xác nhận demo"
          pending={pending}
          error={dialogError}
          onConfirm={() => setPending(true)}
        >
          {pending && (
            <div className="mt-4 flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setPending(false);
                  setDialogOpen(false);
                  setFeedback("Đã nhận kết quả demo thành công.");
                }}
              >
                Hoàn tất demo
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setPending(false);
                  setDialogError(
                    "Demo lỗi: chưa xác nhận thay đổi, có thể thử lại.",
                  );
                }}
              >
                Mô phỏng lỗi
              </Button>
            </div>
          )}
        </ConfirmDialog>
      </Section>

      <Section id="resources" title="Trạng thái tài nguyên">
        <Tabs defaultValue="loading">
          <TabsList aria-label="Trạng thái minh họa">
            <TabsTrigger value="loading">Đang tải</TabsTrigger>
            <TabsTrigger value="empty">Rỗng</TabsTrigger>
            <TabsTrigger value="error">Lỗi</TabsTrigger>
            <TabsTrigger value="forbidden">Không có quyền</TabsTrigger>
          </TabsList>
          <TabsContent value="loading">
            <ResourceState status="loading" />
          </TabsContent>
          <TabsContent value="empty">
            <ResourceState status="empty" />
          </TabsContent>
          <TabsContent value="error">
            <ResourceState
              status="error"
              onRetry={() => setFeedback("Đã nhận yêu cầu thử lại demo.")}
            />
          </TabsContent>
          <TabsContent value="forbidden">
            <ResourceState
              status="forbidden"
              onBack={() => setFeedback("Đã nhận yêu cầu quay lại demo.")}
            />
          </TabsContent>
        </Tabs>
      </Section>

      <Section id="table" title="Bộ lọc và danh sách responsive">
        <FilterBar
          label="Tìm trong dữ liệu mẫu"
          query={query}
          onQueryChange={(next) => {
            setQuery(next);
            setPage(1);
          }}
          onReset={() => {
            setQuery("");
            setPage(1);
          }}
        />
        <ResponsiveDataTable
          caption="Danh sách dữ liệu minh họa"
          rows={rows}
          status="ready"
          filtered={query.length > 0}
          getRowKey={(row) => row.id}
          onReset={() => {
            setQuery("");
            setPage(1);
          }}
          columns={[
            { key: "name", title: "Tên", render: (row) => row.name },
            { key: "state", title: "Trạng thái", render: (row) => row.state },
          ]}
          renderCard={(row) => (
            <>
              <h3 className="font-semibold">{row.name}</h3>
              <p>{row.state}</p>
            </>
          )}
        />
        <Pagination
          page={page}
          pageSize={3}
          totalItems={filteredRows.length}
          onPageChange={setPage}
        />
      </Section>

      <Section id="cards" title="Card và ảnh">
        <div className="grid items-start gap-6 lg:grid-cols-2">
          <CampaignCard
            title="Chiến dịch minh họa"
            summary="Card nhận nhãn, nội dung và ảnh qua props."
            location="Địa điểm minh họa"
            dateLabel="10–15/07/2027"
            statusLabel="Mẫu hiển thị"
            statusTone="info"
            image={{
              desktop: sampleImage,
              mobile: sampleImage,
              alt: "Ảnh minh họa từ tài nguyên setup",
            }}
            to={`${paths.components}#cards`}
          />
          <div className="space-y-6">
            <ShiftCard
              campaignId="demo-campaign"
              shiftId="demo-shift"
              title="Ca minh họa"
              dateLabel="10/07/2027"
              timeLabel="07:00–11:00"
              meetingPoint="Điểm tập trung minh họa"
              capacityLabel="Thông tin chỗ do bên gọi cung cấp"
              statusLabel="Có thể chọn trong demo"
              statusTone="success"
              canSelect
              onSelectShift={(selection) =>
                setFeedback(
                  `Đã chọn ${selection.shiftId}; chưa gửi lệnh đăng ký.`,
                )
              }
            />
            <ImagePicker
              currentImage={sampleImage}
              selectedFile={selectedFile}
              onFileChange={setSelectedFile}
              label="Ảnh minh họa"
            />
          </div>
        </div>
      </Section>
    </>
  );
  if (preview === "auth")
    return (
      <AuthLayout>
        <div className="space-y-8">{content}</div>
      </AuthLayout>
    );
  if (preview === "coordinator" || preview === "primary")
    return (
      <CoordinatorLayout
        session={{
          displayName: "Tài khoản demo",
          description:
            preview === "primary" ? "Điều phối viên chính" : "Điều phối viên",
        }}
        navigation={navigation.map((item) => ({
          ...item,
          active: item.active ?? false,
        }))}
        onLogout={() => {
          setPreview("public");
          setFeedback("Đã kết thúc phiên minh họa.");
        }}
      >
        {content}
      </CoordinatorLayout>
    );
  return <SiteLayout navigation={navigation}>{content}</SiteLayout>;
}
