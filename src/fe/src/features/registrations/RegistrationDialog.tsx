import { Link, useNavigate } from "react-router-dom";
import { CircleCheck, Info } from "lucide-react";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { paths, shiftRegistrationPath } from "@/routes/paths";
import type { useRegistrationFlow } from "./use-registration-flow";
import { useRegistrationContext } from "./registration-context";
import { ShiftSummary } from "./ShiftSummary";
import { dateTimeLabel } from "./format";

export function RegistrationDialog({
  flow,
}: {
  flow: ReturnType<typeof useRegistrationFlow>;
}) {
  const { session } = useRegistrationContext();
  const navigate = useNavigate();
  const { snapshot, phase, outcome } = flow;
  if (!snapshot) return null;
  const guest = session.status === "guest" || session.status === "expired";
  const confirmed = phase === "confirmed";
  const rejected = phase === "rejected";
  const unresolved = phase === "pending" || phase === "unknown";
  const returnTo = shiftRegistrationPath(snapshot.campaignId, snapshot.id);
  const title = guest
    ? "Đăng nhập để tham gia"
    : confirmed
      ? "Đăng ký thành công"
      : rejected
        ? outcome?.status === "rejected" && outcome.code === "CONFLICT"
          ? "Ca này trùng lịch của bạn"
          : "Chưa thể đăng ký ca"
        : phase === "sending"
          ? "Đang gửi đăng ký…"
          : unresolved
            ? phase === "pending"
              ? "Đăng ký đang được xử lý"
              : "Chưa rõ kết quả đăng ký"
            : "Xác nhận tham gia";
  const description = guest
    ? "Đăng nhập rồi xác nhận ca đã chọn. Lựa chọn được giữ, chưa giữ chỗ và chưa gửi đăng ký."
    : confirmed
      ? "Hệ thống đã xác nhận đăng ký tham gia ca này."
      : rejected
        ? "Đăng ký mới chưa được tạo. Những đăng ký hiện tại được giữ nguyên."
        : phase === "sending" || unresolved
          ? "Đang chờ kết quả xác nhận. Không tạo yêu cầu mới cho cùng thao tác."
          : `Bạn đang đăng ký với tài khoản ${session.status === "active" ? session.account.displayName : ""}.`;
  const unavailable =
    snapshot.availability !== "AVAILABLE" && !confirmed && !unresolved;
  return (
    <ConfirmDialog
      open={flow.open}
      onOpenChange={flow.changeOpen}
      title={title}
      description={description}
      eyebrow={
        guest
          ? "KHÁCH CHƯA ĐĂNG NHẬP"
          : confirmed
            ? "HỆ THỐNG ĐÃ XÁC NHẬN"
            : rejected
              ? "KẾT QUẢ TỪ CHỐI"
              : unresolved || phase === "sending"
                ? "CHƯA CÓ KẾT QUẢ XÁC NHẬN"
                : "TRƯỚC KHI GỬI"
      }
      stackActions
      hideCancel={confirmed || rejected || unresolved || phase === "sending"}
      dismissible={!flow.unresolved}
      pending={phase === "sending"}
      cancelLabel="Quay lại chọn ca"
      confirmLabel={
        guest
          ? "Đăng nhập để tiếp tục"
          : confirmed
            ? "Tiếp tục khám phá"
            : rejected || unavailable
              ? "Quay lại chọn ca"
              : unresolved
                ? "Kiểm tra kết quả"
                : "Xác nhận đăng ký"
      }
      error={
        flow.error ||
        (outcome?.status === "rejected" ? outcome.message : undefined)
      }
      onConfirm={() => {
        if (guest)
          navigate(`${paths.login}?returnTo=${encodeURIComponent(returnTo)}`);
        else if (confirmed || rejected || unavailable) flow.changeOpen(false);
        else void flow.run(unresolved);
      }}
    >
      <div className="mt-5 space-y-5">
        {confirmed && (
          <div className="flex size-[60px] items-center justify-center rounded-full bg-secondary text-brand-strong">
            <CircleCheck aria-hidden="true" className="size-8" />
          </div>
        )}
        <ShiftSummary
          shift={snapshot}
          label={
            confirmed
              ? "Ca đã xác nhận"
              : guest
                ? "Ca đã chọn được ghi nhớ"
                : "Ca đã chọn"
          }
        />
        {!guest && phase === "ready" && (
          <>
            <Badge tone="success">
              Còn {snapshot.capacity - snapshot.confirmedCount}/
              {snapshot.capacity} chỗ
            </Badge>
            <p className="text-[13px] text-muted-foreground">
              Hạn đăng ký: {dateTimeLabel(snapshot.registrationCloseAt)}
            </p>
          </>
        )}
        <p className="text-[13px] text-muted-foreground">
          Hạn đổi/hủy: {dateTimeLabel(snapshot.transferCancelDeadline)}
        </p>
        {!confirmed && !rejected && (
          <div className="flex items-start gap-2.5 rounded-xl bg-info-surface p-4 text-info">
            <Info aria-hidden="true" className="size-5 shrink-0" />
            <div className="space-y-1 text-[13px]">
              <p className="text-sm font-bold">
                {guest
                  ? "Không mất lựa chọn, chưa giữ chỗ"
                  : unresolved
                    ? "Kiểm tra kết quả trước khi gửi lại"
                    : "Kiểm tra lịch trước khi xác nhận"}
              </p>
              <p>
                {guest
                  ? "Sau đăng nhập, bạn quay lại đúng ca này và tự xác nhận. Chỗ trống sẽ được kiểm tra lại."
                  : unresolved
                    ? "Yêu cầu được giữ nguyên để đối soát. Chưa có xác nhận thành công thì đăng ký chưa được hiển thị là thành công."
                    : "Hệ thống kiểm tra chỗ trống, hạn đăng ký và ca đã có của bạn. Chỉ khi nhận xác nhận thành công, đăng ký mới có hiệu lực."}
              </p>
            </div>
          </div>
        )}
        {unresolved && (
          <>
            <p className="text-xs wrap-anywhere text-muted-foreground">
              Mã đối soát: {flow.operationKey}
            </p>
            {flow.canRetry && (
              <Button
                variant="outline"
                className="w-full whitespace-normal"
                onClick={() => {
                  void flow.run(false);
                }}
              >
                Gửi lại cùng yêu cầu
              </Button>
            )}
          </>
        )}
        {guest && (
          <Button
            variant="outline"
            className="w-full"
            nativeButton={false}
            role="link"
            render={
              <Link
                to={`${paths.register}?returnTo=${encodeURIComponent(returnTo)}`}
              />
            }
          >
            Tạo tài khoản
          </Button>
        )}
        {flow.warning && (
          <p role="status" className="text-sm text-warning">
            {flow.warning}
          </p>
        )}
      </div>
    </ConfirmDialog>
  );
}
