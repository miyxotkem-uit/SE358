import { Link, useParams } from "react-router-dom";
import { ShiftCard } from "@/components/shared/ShiftCard";
import { ResourceState } from "@/components/shared/ResourceState";
import { campaignPath, shiftRegistrationPath } from "@/routes/paths";
import { availabilityLabels } from "@/services/registrations/contracts";
import { useRegistrationContext } from "./registration-context";
import { useRegistrationFlow } from "./use-registration-flow";
import { RegistrationDialog } from "./RegistrationDialog";
import { dateLabel, dateTimeLabel, timeLabel } from "./format";

export default function RegistrationPage() {
  const { campaignId = "", shiftId = "" } = useParams();
  const { session } = useRegistrationContext();
  return (
    <RegistrationEntry
      key={`${session.status === "active" ? session.account.id : session.status}:${campaignId}:${shiftId}`}
      campaignId={campaignId}
      shiftId={shiftId}
    />
  );
}
export function RegistrationEntry({
  campaignId,
  shiftId,
}: {
  campaignId: string;
  shiftId: string;
}) {
  const { session, service } = useRegistrationContext();
  const flow = useRegistrationFlow({ campaignId, shiftId });
  const { snapshot } = flow;
  const blockedSession = !["active", "guest", "expired"].includes(
    session.status,
  );
  const active = session.status === "active";
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header className="space-y-3">
        <p className="text-sm text-muted-foreground">Chiến dịch / Đăng ký ca</p>
        <h1 className="text-[28px] font-bold sm:text-[32px]">
          Xác nhận đăng ký ca
        </h1>
        <p className="text-muted-foreground">
          Kiểm tra thông tin ca trước khi xác nhận tham gia.
        </p>
      </header>
      {service.mode === "mock" && (
        <p className="rounded-xl bg-warning-surface p-4 text-sm text-warning">
          Dữ liệu giả lập HM6. Kết quả này không phải đăng ký thật.
        </p>
      )}
      {blockedSession ? (
        <ResourceState
          status={session.status === "checking" ? "loading" : "forbidden"}
          message={
            session.status === "inactive"
              ? "Tài khoản đã bị tạm khóa. Không thể đăng ký ca."
              : "Phiên hiện tại chưa đủ điều kiện đăng ký ca."
          }
        />
      ) : flow.loading ? (
        <ResourceState status="loading" message="Đang tải ca đã chọn…" />
      ) : !snapshot ? (
        <ResourceState
          status="error"
          message={flow.error}
          onRetry={() => {
            void flow.reload();
          }}
        />
      ) : (
        <>
          {flow.otherOperation && (
            <p
              role="alert"
              className="rounded-xl bg-warning-surface p-4 text-warning"
            >
              Bạn còn yêu cầu chưa rõ kết quả.{" "}
              <Link
                className="font-bold underline"
                to={shiftRegistrationPath(
                  flow.otherOperation.command.payload.campaignId,
                  flow.otherOperation.command.payload.shiftId,
                )}
              >
                Kiểm tra yêu cầu trước đó
              </Link>{" "}
              trước khi đăng ký ca khác.
            </p>
          )}
          {flow.error && !flow.open && (
            <p role="alert" className="text-destructive">
              {flow.error}
            </p>
          )}
          <ShiftCard
            campaignId={snapshot.campaignId}
            shiftId={snapshot.id}
            title={snapshot.name}
            dateLabel={dateLabel(snapshot.startTime)}
            timeLabel={`${timeLabel(snapshot.startTime)} – ${timeLabel(snapshot.endTime)} (GMT+7)`}
            meetingPoint={snapshot.location}
            capacityLabel={`Còn ${snapshot.capacity - snapshot.confirmedCount}/${snapshot.capacity} chỗ`}
            statusLabel={
              snapshot.ownRegistration
                ? "Đã đăng ký"
                : availabilityLabels[snapshot.availability]
            }
            statusTone={
              snapshot.ownRegistration || snapshot.availability === "AVAILABLE"
                ? "success"
                : "warning"
            }
            actionLabel={
              snapshot.ownRegistration
                ? "Đã đăng ký"
                : active
                  ? "Đăng ký ca"
                  : "Đăng nhập để đăng ký"
            }
            canSelect={
              flow.canStart &&
              !snapshot.ownRegistration &&
              snapshot.availability === "AVAILABLE" &&
              !flow.unresolved
            }
            actionHint={
              snapshot.ownRegistration
                ? "Đăng ký đã được hệ thống xác nhận."
                : snapshot.availability !== "AVAILABLE"
                  ? availabilityLabels[snapshot.availability]
                  : "Chưa giữ chỗ cho đến khi có xác nhận."
            }
            onSelectShift={() => flow.changeOpen(true)}
          />
          <section
            aria-label="Thông tin đăng ký"
            className="space-y-3 rounded-xl border bg-background p-5 text-sm"
          >
            <p>
              <span className="font-semibold">Chiến dịch:</span>{" "}
              {snapshot.campaignTitle}
            </p>
            <p>
              <span className="font-semibold">Hạn đăng ký:</span>{" "}
              {dateTimeLabel(snapshot.registrationCloseAt)}
            </p>
            <p>
              <span className="font-semibold">Hạn đổi/hủy:</span>{" "}
              {dateTimeLabel(snapshot.transferCancelDeadline)}
            </p>
            <p className="text-muted-foreground">
              Chỗ trống và điều kiện đăng ký được kiểm tra lại khi gửi yêu cầu.
              Lịch, đổi và hủy đăng ký sẽ được triển khai trong Sprint 2.
            </p>
          </section>
          <RegistrationDialog flow={flow} />
        </>
      )}
      <Link
        className="inline-block py-2 font-semibold text-brand-strong underline"
        to={campaignPath(campaignId)}
      >
        Quay lại chiến dịch
      </Link>
    </div>
  );
}
