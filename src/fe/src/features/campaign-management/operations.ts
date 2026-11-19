import type { ApiClient } from "../../services/http/client.ts";
import type { Hm7Service } from "./hm7/contracts.ts";
import { createHttpHm7Service } from "./hm7/http-service.ts";

/** Service các màn vận hành của điều phối (HM7 danh sách đăng ký…), cùng một ApiClient có bearer token. */
export interface OperationsServices {
  registrations: Hm7Service;
}

export function createHttpOperations(api: ApiClient): OperationsServices {
  return { registrations: createHttpHm7Service(api) };
}
