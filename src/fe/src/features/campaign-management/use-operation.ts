import { useRef, useState } from "react";
import { ApiError } from "@/services/http/client";

export interface OperationState {
  pending: boolean;
  error: string;
  /** Mất phản hồi: giữ nguyên khóa để gửi lại đúng lệnh, máy chủ phát lại kết quả đã lưu. */
  unknown: boolean;
  notice: string;
}

/**
 * Chạy lệnh ghi với Idempotency-Key; sau mọi phản hồi máy chủ đều tải lại trạng thái.
 * STALE_VERSION ⇒ tự tải lại và báo, không ghi đè kết quả mới.
 */
export function useOperation(reload: () => void) {
  const [state, setState] = useState<OperationState>({
    pending: false,
    error: "",
    unknown: false,
    notice: "",
  });
  const last = useRef<{
    key: string;
    run: (key: string) => Promise<void>;
    notice: string;
  } | null>(null);

  async function execute(
    run: (key: string) => Promise<void>,
    notice: string,
    key: string = crypto.randomUUID(),
  ): Promise<boolean> {
    last.current = { key, run, notice };
    setState({ pending: true, error: "", unknown: false, notice: "" });
    try {
      await run(key);
      last.current = null;
      setState({ pending: false, error: "", unknown: false, notice });
      reload();
      return true;
    } catch (error) {
      if (error instanceof ApiError && error.kind === "http") {
        last.current = null;
        setState({
          pending: false,
          unknown: false,
          notice: "",
          error:
            error.code === "STALE_VERSION"
              ? "Dữ liệu vừa được cập nhật bởi thao tác khác. Đã tải lại trạng thái mới nhất, vui lòng kiểm tra rồi thao tác lại."
              : (error.serverMessage ?? error.message),
        });
        reload();
        return false;
      }
      setState({
        pending: false,
        unknown: true,
        notice: "",
        error:
          "Chưa xác định kết quả do mất phản hồi. Bấm “Gửi lại” để thử lại cùng yêu cầu, hệ thống không ghi lặp.",
      });
      return false;
    }
  }

  return {
    state,
    execute,
    /** Gửi lại đúng lệnh vừa mất phản hồi với cùng key; không có lệnh treo thì trả false. */
    retry: async () => {
      const previous = last.current;
      return previous
        ? execute(previous.run, previous.notice, previous.key)
        : false;
    },
    /** Bắt đầu thao tác khác: bỏ lệnh treo để nút xác nhận mới không gửi lại lệnh cũ. */
    clear: () => {
      last.current = null;
      setState((s) => ({ ...s, error: "", notice: "", unknown: false }));
    },
  };
}
