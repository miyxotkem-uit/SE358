import { createMockAuth, MOCK_AUTH_KEY } from "./mock-auth";
import { AuthError, type AuthPort } from "./contracts";
import { createClient } from "@supabase/supabase-js";
import { createApiClient } from "@/services/http/client";
import { createApiConfig } from "@/services/config";
import { createSupabaseAuth } from "./supabase-auth";
import { paths } from "@/routes/paths";
import { createHttpPermissionService } from "@/services/permissions/http";
import { unconfiguredPermissionService } from "@/features/permissions/composition";
import { createHttpRegistrationService } from "@/services/registrations/http";
import { unconfiguredRegistrationService } from "@/features/registrations/composition";
import { createHttpHm3Service } from "@/features/campaign-management/hm3/http-service";
import { createHttpHm4Service } from "@/features/campaign-management/hm4/http-service";
import { createHttpOperations } from "@/features/campaign-management/operations";
import { createHttpScheduleService } from "@/services/schedule/http";

/** Mock is an explicit development option; never silently fall back from real Auth. */
export function createBrowserServices() {
  if (import.meta.env.VITE_AUTH_MODE !== "mock" || !import.meta.env.DEV) {
    const url = import.meta.env.VITE_SUPABASE_URL;
    const key =
      import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
      import.meta.env.VITE_SUPABASE_ANON_KEY;
    const isPlaceholder = (val?: string) => !val || val.includes("<") || val.includes("your-project");
    if (url && key && !isPlaceholder(url) && !isPlaceholder(key) && import.meta.env.VITE_AUTH_MODE !== "mock") {
      try {
        const client = createClient(url, key, {
          auth: {
            flowType: "pkce",
            detectSessionInUrl: false,
            persistSession: true,
            autoRefreshToken: true,
          },
        });
        const apiBaseUrl =
          import.meta.env.VITE_API_BASE_URL ||
          `${window.location.origin}/api/v1`;
        const getAccessToken = async () => {
          const { data, error } = await client.auth.getSession();
          if (error) throw error;
          return data.session?.access_token ?? null;
        };
        const api = createApiClient(createApiConfig(apiBaseUrl), {
          getAccessToken,
        });
        const auth = createSupabaseAuth({
          auth: client.auth,
          api,
          callbackUrl: new URL(paths.authCallback, window.location.origin).href,
        });
        return {
          auth,
          permissions: createHttpPermissionService(api),
          registrations: createHttpRegistrationService(api),
          campaignManagement: createHttpHm3Service(apiBaseUrl, getAccessToken),
          shiftManagement: createHttpHm4Service(apiBaseUrl, getAccessToken),
          operations: createHttpOperations(api),
          schedule: createHttpScheduleService(api),
        };
      } catch (err) {
        console.warn("Lỗi khởi tạo Supabase Client:", err);
      }
    }
    const unavailable = async (): Promise<never> => {
      throw new AuthError(
        "UNCONFIGURED",
        "Chưa cấu hình Supabase Auth. Kiểm tra VITE_SUPABASE_URL và VITE_SUPABASE_PUBLISHABLE_KEY trong môi trường frontend.",
      );
    };
    const auth: AuthPort = {
      mode: "provider",
      restore: unavailable,
      login: unavailable,
      register: unavailable,
      resendVerification: unavailable,
      verificationStatus: unavailable,
      completeCallback: unavailable,
      requestRecovery: unavailable,
      canResetPassword: unavailable,
      resetPassword: unavailable,
      logout: unavailable,
    };
    return {
      auth,
      permissions: unconfiguredPermissionService,
      registrations: unconfiguredRegistrationService,
      campaignManagement: null,
      shiftManagement: null,
      operations: null,
      schedule: null,
    };
  }
  const auth = createMockAuth({
    storage: {
      getItem: (key) => window.localStorage.getItem(key),
      setItem: (key, value) => window.localStorage.setItem(key, value),
    },
    listen: (listener) => {
      const onStorage = (event: StorageEvent) => {
        if (event.key === MOCK_AUTH_KEY || event.key === null) listener();
      };
      window.addEventListener("storage", onStorage);
      return () => window.removeEventListener("storage", onStorage);
    },
  });
  return {
    auth,
    permissions: unconfiguredPermissionService,
    registrations: unconfiguredRegistrationService,
    campaignManagement: null,
    shiftManagement: null,
    operations: null,
    schedule: null,
  };
}
