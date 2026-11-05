import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type SubmitEvent,
} from "react";
import { ArrowRight, Info } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { ResourceState } from "@/components/shared/ResourceState";
import { ResponsiveDataTable } from "@/components/shared/ResponsiveDataTable";
import { Pagination } from "@/components/shared/Pagination";
import type { CommandIdentity } from "@/contracts/ports";
import { permissionJournal } from "@/services/permissions/command-journal";
import {
  permissionMessage,
  protectsLastPrimary,
  roleLabels,
  type AccountRole,
  type AdministrationSnapshot,
  type ManagedAccountDTO,
  type PermissionCommand,
  type PermissionOutcome,
} from "@/services/permissions/contracts";
import { usePermissions } from "./permission-context";

const panelClass = "space-y-5 rounded-2xl border bg-background p-5 sm:p-6";
function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section aria-label={title} className={panelClass}>
      <h2 className="text-xl font-bold">{title}</h2>
      {children}
    </section>
  );
}
function Notice({
  children,
  warning = false,
}: {
  children: ReactNode;
  warning?: boolean;
}) {
  return (
    <div
      className={`flex items-start gap-3 rounded-xl p-4 text-sm ${warning ? "bg-warning-surface text-warning" : "bg-info-surface text-info"}`}
    >
      <Info aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
      <div className="min-w-0 space-y-1">{children}</div>
    </div>
  );
}
interface CommandDialog {
  title: string;
  description: string;
  command: CommandIdentity<PermissionCommand>;
  phase: "ready" | "sending" | "unknown" | "pending" | "rejected";
  error?: string;
  result?: PermissionOutcome;
}

export default function PermissionsPage() {
  const { access, service, refresh } = usePermissions();
  const context = access.status === "ready" ? access.context : null;
  const [snapshot, setSnapshot] = useState<AdministrationSnapshot | null>(null);
  const [loadState, setLoadState] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  const [loadError, setLoadError] = useState("");
  const [query, setQuery] = useState("");
  const [searched, setSearched] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [campaignId, setCampaignId] = useState("");
  const [grantCampaignId, setGrantCampaignId] = useState("");
  const [recovered] = useState(() =>
    context ? permissionJournal.read(context.account.id) : null,
  );
  const [newRole, setNewRole] = useState<AccountRole>(
    recovered?.command.payload.type === "change-role"
      ? recovered.command.payload.role
      : "COORDINATOR",
  );
  const [dialog, setDialog] = useState<CommandDialog | null>(() =>
    recovered
      ? {
          title: "Kiểm tra thao tác trước đó",
          description:
            "Thao tác trước đó chưa có kết quả xác nhận. Giữ nguyên key và nội dung, không tạo thao tác mới.",
          command: recovered.command,
          phase: recovered.phase,
        }
      : null,
  );
  const [message, setMessage] = useState("");
  const request = useRef(0);
  const commandLock = useRef(false);
  const mounted = useRef(true);
  const load = useCallback(async () => {
    const own = ++request.current;
    setLoadState("loading");
    try {
      const next = await service.getAdministration();
      if (request.current !== own) return;
      setSnapshot(next);
      setLoadState("ready");
      setCampaignId((current) =>
        next.campaigns.some((item) => item.id === current)
          ? current
          : (next.campaigns[0]?.id ?? ""),
      );
      setGrantCampaignId((current) =>
        next.campaigns.some((item) => item.id === current)
          ? current
          : (next.campaigns[0]?.id ?? ""),
      );
      setSelectedId((current) =>
        next.accounts.some((item) => item.id === current) ? current : null,
      );
    } catch (error) {
      if (request.current === own) {
        setSnapshot(null);
        setLoadState("error");
        setLoadError(permissionMessage(error));
      }
    }
  }, [service]);
  useEffect(() => {
    const version = request;
    let live = true;
    mounted.current = true;
    void Promise.resolve().then(() => {
      if (live) return load();
    });
    return () => {
      live = false;
      mounted.current = false;
      version.current++;
    };
  }, [load]);
  const selected = snapshot?.accounts.find((item) => item.id === selectedId);
  const campaign = snapshot?.campaigns.find((item) => item.id === campaignId);
  const grantCampaign = snapshot?.campaigns.find(
    (item) => item.id === grantCampaignId,
  );
  const results = useMemo(() => {
    const normalize = (value: string) =>
      value
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase();
    const text = normalize(searched ?? "");
    return (
      snapshot?.accounts.filter((item) =>
        normalize(`${item.fullName} ${item.email}`).includes(text),
      ) ?? []
    );
  }, [snapshot, searched]);
  if (loadState !== "ready" || !snapshot || !context)
    return (
      <ResourceState
        status={loadState === "error" ? "error" : "loading"}
        message={loadError || "Đang tải thông tin quản trị…"}
        onRetry={() => {
          void load();
        }}
      />
    );
  const rights = context.capabilities;
  const protectedLast =
    selected && protectsLastPrimary(selected, snapshot.activePrimaryCount);
  const duplicate =
    selected &&
    snapshot.assignments.some(
      (item) =>
        item.campaignId === grantCampaignId &&
        item.coordinatorId === selected.id,
    );
  const grantDisabled =
    !selected ||
    !grantCampaignId ||
    !rights.assignmentCampaignIds.includes(grantCampaignId) ||
    selected.status !== "ACTIVE" ||
    (service.mode === "http"
      ? selected.role !== "COORDINATOR"
      : selected.role === "VOLUNTEER") ||
    Boolean(duplicate);
  const assignments = snapshot.assignments.filter(
    (item) => item.campaignId === campaignId,
  );
  const unresolved = dialog?.phase === "unknown" || dialog?.phase === "pending";

  function open(
    payload: PermissionCommand,
    title: string,
    description: string,
  ) {
    setDialog({
      command: { idempotencyKey: crypto.randomUUID(), payload },
      title,
      description,
      phase: "ready",
    });
  }
  function closeDialog(next: boolean) {
    if (!next && !unresolved && !commandLock.current) setDialog(null);
  }
  async function run(check: boolean) {
    if (!dialog || commandLock.current) return;
    if (dialog.phase === "rejected") {
      setDialog(null);
      await load();
      return;
    }
    commandLock.current = true;
    const command = dialog.command;
    const accountId = context!.account.id;
    const payload = command.payload;
    const affectsSelf =
      payload.type === "change-role" || payload.type === "change-status"
        ? payload.accountId === accountId
        : payload.type === "assign"
          ? payload.coordinatorId === accountId
          : snapshot?.assignments.some(
              (item) =>
                item.id === payload.assignmentId &&
                item.coordinatorId === accountId,
            );
    setDialog({ ...dialog, phase: "sending", error: undefined });
    try {
      // Ghi trước khi gửi; nếu storage không ghi được thì không gửi command mới.
      permissionJournal.write(accountId, { command, phase: "unknown" });
      const outcome = await (check
        ? service.check(command)
        : service.execute(command));
      if (!mounted.current) return;
      if (outcome.status === "confirmed") {
        permissionJournal.clear(accountId);
        setDialog(null);
        setMessage("Đã cập nhật thành công theo kết quả xác nhận.");
        if (affectsSelf) await refresh();
        else await load();
      } else if (outcome.status === "rejected") {
        permissionJournal.clear(accountId);
        setDialog({
          ...dialog,
          phase: "rejected",
          error: outcome.message,
          result: outcome,
        });
        if (
          service.mode === "http" &&
          [
            "FORBIDDEN",
            "UNAUTHENTICATED",
            "ACCOUNT_INACTIVE",
            "HTTP_401",
          ].includes(outcome.code)
        )
          await refresh();
      } else {
        permissionJournal.write(accountId, { command, phase: outcome.status });
        setDialog({
          ...dialog,
          phase: outcome.status,
          error:
            outcome.status === "pending"
              ? "Thao tác đang được xử lý. Kiểm tra kết quả, chưa gửi thao tác mới."
              : "Chưa rõ kết quả. Giữ nguyên key và nội dung để kiểm tra hoặc gửi lại cùng thao tác.",
          result: outcome,
        });
        if (affectsSelf) await refresh();
      }
    } catch (error) {
      if (mounted.current)
        setDialog({
          ...dialog,
          phase: "unknown",
          error: permissionMessage(error),
        });
      if (affectsSelf) await refresh();
    } finally {
      commandLock.current = false;
    }
  }
  const choose = (account: ManagedAccountDTO) => {
    setSelectedId(account.id);
    setNewRole(account.role);
    setMessage("");
  };
  const chooseButton = (account: ManagedAccountDTO) => (
    <Button
      type="button"
      variant="outline"
      onClick={() => choose(account)}
      aria-label={`Chọn ${account.fullName}`}
    >
      Chọn
    </Button>
  );
  function search(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setSearched(query.trim());
    setPage(1);
    setSelectedId(null);
  }

  return (
    <div className="space-y-6">
      <p className="text-sm text-muted-foreground">
        Điều phối / Quản trị điều phối
      </p>
      <header className="space-y-2">
        <h1 className="text-[28px] font-bold sm:text-[32px]">
          Quản trị điều phối
        </h1>
        <p className="text-muted-foreground">
          Tìm người dùng đã có tài khoản để xem vai trò toàn hệ thống và
          giao/thu hồi phân công theo từng chiến dịch.
        </p>
      </header>
      {message && (
        <p
          role="status"
          className="rounded-xl bg-secondary p-4 text-brand-strong"
        >
          {message}
        </p>
      )}
      <Notice>
        <p className="font-bold">Hai phạm vi khác nhau</p>
        <p>
          Vai trò toàn hệ thống là thuộc tính tài khoản. Phân công chỉ áp dụng
          cho chiến dịch đã chọn và không thay đổi vai trò toàn hệ thống.
        </p>
      </Notice>
      <Panel title="Tìm người dùng hiện có">
        <form onSubmit={search} className="space-y-5">
          <div className="grid gap-5 md:grid-cols-2">
            <Field>
              <FieldLabel htmlFor="permission-query">Tên hoặc email</FieldLabel>
              <Input
                id="permission-query"
                type="search"
                value={query}
                onValueChange={setQuery}
                placeholder="Nhập tên hoặc email"
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="permission-campaign">Chiến dịch</FieldLabel>
              <Select
                id="permission-campaign"
                aria-label="Chiến dịch"
                value={campaignId || null}
                onValueChange={(value) => {
                  setCampaignId(value ?? "");
                  setGrantCampaignId(value ?? "");
                }}
                options={snapshot.campaigns.map((item) => ({
                  value: item.id,
                  label: item.title,
                }))}
              />
            </Field>
          </div>
          <Button type="submit" className="w-full font-bold sm:w-auto">
            <ArrowRight aria-hidden="true" />
            Tìm người dùng
          </Button>
        </form>
        {searched !== null && (
          <div className="space-y-3">
            <ResponsiveDataTable
              caption="Kết quả tìm tài khoản"
              status="ready"
              rows={results.slice((page - 1) * 3, page * 3)}
              getRowKey={(item) => item.id}
              filtered
              columns={[
                {
                  key: "name",
                  title: "Tài khoản",
                  render: (item) => (
                    <div className="space-y-1">
                      <p className="font-semibold">{item.fullName}</p>
                      <p className="wrap-anywhere text-muted-foreground">
                        {item.email}
                      </p>
                    </div>
                  ),
                },
                {
                  key: "role",
                  title: "Vai trò",
                  render: (item) => roleLabels[item.role],
                },
                { key: "select", title: "Thao tác", render: chooseButton },
              ]}
              renderCard={(item) => (
                <div className="space-y-3">
                  <p className="font-bold">{item.fullName}</p>
                  <p className="text-muted-foreground">{item.email}</p>
                  <p>{roleLabels[item.role]}</p>
                  {chooseButton(item)}
                </div>
              )}
              onReset={() => {
                setQuery("");
                setSearched("");
                setPage(1);
              }}
            />
            {results.length > 0 && (
              <Pagination
                page={page}
                pageSize={3}
                totalItems={results.length}
                onPageChange={setPage}
                label="Phân trang tìm tài khoản"
              />
            )}
          </div>
        )}
      </Panel>
      {selected && (
        <div className="grid items-start gap-6 lg:grid-cols-2">
          <div className="min-w-0 space-y-6">
            <Panel title="Người dùng được chọn">
              <p className="text-[22px] font-bold wrap-anywhere">
                {selected.fullName}
              </p>
              <p className="wrap-anywhere text-muted-foreground">
                {selected.email}
              </p>
              <Badge tone={selected.status === "ACTIVE" ? "success" : "danger"}>
                {selected.status === "ACTIVE"
                  ? "Tài khoản hoạt động"
                  : "Tài khoản tạm khóa"}
              </Badge>
              <div className="space-y-3">
                <p className="font-bold">Vai trò toàn hệ thống</p>
                <p>{roleLabels[selected.role]}</p>
                <p className="text-[13px] text-muted-foreground">
                  Vai trò toàn hệ thống không thay đổi khi giao hoặc thu hồi
                  phân công chiến dịch.
                </p>
              </div>
              {protectedLast && (
                <Notice warning>
                  Đây là Điều phối viên chính ACTIVE cuối cùng. Không thể hạ vai
                  trò hoặc tạm khóa tài khoản; vẫn có thể thu hồi từng phân
                  công.
                </Notice>
              )}
              <Button
                variant="outline"
                className="w-full whitespace-normal"
                disabled={!rights.changeRoles || Boolean(protectedLast)}
                onClick={() => {
                  setNewRole(selected.role);
                  open(
                    {
                      type: "change-role",
                      accountId: selected.id,
                      role: selected.role,
                      expectedRevision: snapshot.revision,
                    },
                    "Đổi vai trò toàn hệ thống?",
                    `${selected.fullName} · Vai trò hiện tại: ${roleLabels[selected.role]}. ${service.mode === "http" ? "Thay đổi áp dụng toàn hệ thống. Nếu không còn vai trò điều phối viên, các phân công hiện tại sẽ được thu hồi." : "Thay đổi áp dụng toàn hệ thống, không thay đổi các bản ghi phân công."}`,
                  );
                }}
              >
                Đổi vai trò toàn hệ thống
              </Button>
              <Button
                variant={
                  selected.status === "ACTIVE" ? "destructive-soft" : "outline"
                }
                className="w-full"
                disabled={!rights.changeAccountStatus || Boolean(protectedLast)}
                onClick={() =>
                  open(
                    {
                      type: "change-status",
                      accountId: selected.id,
                      status:
                        selected.status === "ACTIVE" ? "INACTIVE" : "ACTIVE",
                      expectedRevision: snapshot.revision,
                    },
                    selected.status === "ACTIVE"
                      ? "Tạm khóa tài khoản?"
                      : "Kích hoạt tài khoản?",
                    `${selected.fullName}. ${selected.status === "ACTIVE" ? (service.mode === "http" ? "Tài khoản sẽ không thể thao tác và các phân công hiện tại sẽ được thu hồi." : "Tài khoản sẽ không thể thao tác; các phân công vẫn được giữ để đối soát.") : "Tài khoản có thể hoạt động trở lại; phân công đã thu hồi cần được giao lại."}`,
                  )
                }
              >
                {selected.status === "ACTIVE"
                  ? "Tạm khóa tài khoản"
                  : "Kích hoạt tài khoản"}
              </Button>
              {!rights.changeRoles && (
                <p className="text-sm text-muted-foreground">
                  Bạn chưa được cấp quyền đổi vai trò.
                </p>
              )}
              {!rights.changeAccountStatus && (
                <p className="text-sm text-muted-foreground">
                  Bạn chưa được cấp quyền thay đổi trạng thái tài khoản.
                </p>
              )}
            </Panel>
          </div>
          <div className="min-w-0 space-y-6">
            <Panel title="Phân công chiến dịch">
              <p className="font-bold wrap-anywhere">
                Chiến dịch:{" "}
                {grantCampaign?.title ?? "Chưa có trong phạm vi phân công"}
              </p>
              <Field>
                <FieldLabel htmlFor="grant-campaign">
                  Chọn chiến dịch để giao phân công
                </FieldLabel>
                <Select
                  id="grant-campaign"
                  aria-label="Chọn chiến dịch để giao phân công"
                  value={grantCampaignId || null}
                  onValueChange={(value) => setGrantCampaignId(value ?? "")}
                  options={snapshot.campaigns.map((item) => ({
                    value: item.id,
                    label: item.title,
                  }))}
                />
              </Field>
              <Button
                className="w-full font-bold sm:w-auto"
                disabled={grantDisabled}
                onClick={() => {
                  if (grantCampaign)
                    open(
                      {
                        type: "assign",
                        campaignId: grantCampaign.id,
                        coordinatorId: selected.id,
                        expectedRevision: snapshot.revision,
                      },
                      "Giao phân công chiến dịch?",
                      `Giao ${selected.fullName} quản lý ${grantCampaign.title}. Không đổi vai trò toàn hệ thống.`,
                    );
                }}
              >
                <ArrowRight aria-hidden="true" />
                Giao phân công
              </Button>
              {grantDisabled && (
                <p className="text-sm text-muted-foreground">
                  {duplicate
                    ? "Tài khoản đã được phân công trong chiến dịch này."
                    : service.mode === "http" &&
                        selected.role === "PRIMARY_COORDINATOR"
                      ? "Điều phối viên chính đã có quyền quản trị toàn hệ thống; phân công chiến dịch dành cho điều phối viên."
                      : selected.role === "VOLUNTEER"
                        ? "Cần tài khoản có vai trò điều phối trước khi giao phân công."
                        : selected.status !== "ACTIVE"
                          ? "Tài khoản cần hoạt động để nhận phân công."
                          : "Chiến dịch chưa được cấp quyền phân công."}
                </p>
              )}
            </Panel>
          </div>
        </div>
      )}
      <Panel
        title={`Phân công hiện tại · ${campaign?.title ?? "Chưa chọn chiến dịch"}`}
      >
        <p className="text-sm text-muted-foreground">
          Thu hồi chỉ bỏ phân công trong chiến dịch này, giữ nguyên vai trò toàn
          hệ thống và phân công ở các chiến dịch khác.
        </p>
        {assignments.length ? (
          <ul className="divide-y">
            {assignments.map((assignment) => {
              const account = snapshot.accounts.find(
                (item) => item.id === assignment.coordinatorId,
              );
              return (
                <li
                  key={assignment.id}
                  className="flex min-w-0 flex-col items-start justify-between gap-5 py-4 sm:flex-row"
                >
                  <div className="min-w-0 space-y-1.5">
                    <p className="font-bold wrap-anywhere">
                      {account?.fullName ??
                        "Tài khoản không còn trong danh sách"}
                    </p>
                    <p className="wrap-anywhere">
                      Phân công cho {campaign?.title}
                    </p>
                    <p className="text-[13px] text-muted-foreground">
                      Thu hồi chỉ ảnh hưởng đến chiến dịch này.
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    className="w-full sm:w-auto"
                    aria-label={`Thu hồi phân công ${account?.fullName ?? assignment.id}`}
                    onClick={() =>
                      open(
                        {
                          type: "revoke",
                          campaignId: assignment.campaignId,
                          assignmentId: assignment.id,
                          expectedRevision: snapshot.revision,
                        },
                        "Thu hồi phân công?",
                        `Thu hồi phân công của ${account?.fullName ?? "tài khoản"} tại ${campaign?.title}. Vai trò toàn hệ thống và phân công ở chiến dịch khác không đổi.`,
                      )
                    }
                  >
                    Thu hồi phân công
                  </Button>
                </li>
              );
            })}
          </ul>
        ) : (
          <ResourceState
            status="empty"
            message="Chưa có tài khoản được phân công trong chiến dịch này."
          />
        )}
      </Panel>
      {dialog && (
        <ConfirmDialog
          open
          onOpenChange={closeDialog}
          title={dialog.title}
          description={dialog.description}
          pending={dialog.phase === "sending"}
          dismissible={!unresolved}
          error={dialog.error}
          destructive={
            dialog.command.payload.type === "revoke" ||
            (dialog.command.payload.type === "change-status" &&
              dialog.command.payload.status === "INACTIVE")
          }
          confirmLabel={
            dialog.phase === "rejected"
              ? "Đóng và tải lại dữ liệu"
              : unresolved
                ? "Kiểm tra kết quả"
                : "Xác nhận"
          }
          onConfirm={() => {
            void run(Boolean(unresolved));
          }}
        >
          {dialog.command.payload.type === "change-role" && (
            <Field className="mt-5">
              <FieldLabel htmlFor="new-global-role">Vai trò mới</FieldLabel>
              <Select
                id="new-global-role"
                aria-label="Vai trò mới"
                value={newRole}
                disabled={dialog.phase !== "ready"}
                onValueChange={(value) => {
                  if (value && dialog.phase === "ready") {
                    setNewRole(value as AccountRole);
                    setDialog({
                      ...dialog,
                      command: {
                        ...dialog.command,
                        payload: {
                          ...dialog.command.payload,
                          type: "change-role",
                          accountId: (
                            dialog.command.payload as Extract<
                              PermissionCommand,
                              { type: "change-role" }
                            >
                          ).accountId,
                          role: value as AccountRole,
                        },
                      },
                    });
                  }
                }}
                options={Object.entries(roleLabels).map(([value, label]) => ({
                  value,
                  label,
                }))}
              />
            </Field>
          )}
          {unresolved && (
            <Button
              type="button"
              variant="outline"
              className="mt-4 w-full whitespace-normal"
              onClick={() => {
                void run(false);
              }}
            >
              Gửi lại cùng thao tác
            </Button>
          )}
        </ConfirmDialog>
      )}
    </div>
  );
}
