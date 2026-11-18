import type { ApiClient } from "../../services/http/client.ts";
import type { Hm7Service } from "./hm7/contracts.ts";
import { createHttpHm7Service } from "./hm7/http-service.ts";
import type { Hm9Service } from "./hm9/contracts.ts";
import { createHttpHm9Service } from "./hm9/http-service.ts";
import type { Hm10Service } from "./hm10/contracts.ts";
import { createHttpHm10Service } from "./hm10/http-service.ts";

/** Service các màn vận hành của điều phối (HM7 danh sách đăng ký…), cùng một ApiClient có bearer token. */
export interface OperationsServices {
  registrations: Hm7Service;
  attendance: Hm9Service;
  reports: Hm10Service;
}

export function createHttpOperations(api: ApiClient): OperationsServices {
  return {
    registrations: createHttpHm7Service(api),
    attendance: createHttpHm9Service(api),
    reports: createHttpHm10Service(api),
  };
}
