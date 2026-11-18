import { createHm7Demo } from "./hm7/demo.ts";
import { createHm9Demo } from "./hm9/demo.ts";
import type { OperationsServices } from "./operations.ts";

/** Chỉ nạp khi dev bật VITE_USE_MOCK; một runtime dùng chung giữa các route. */
export const operationsDemo: OperationsServices = {
  registrations: createHm7Demo(),
  attendance: createHm9Demo(),
};
