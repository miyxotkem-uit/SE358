import { lazy, Suspense } from "react";
import { BrowserRouter } from "react-router-dom";
import { AppRoutes } from "@/routes/AppRoutes";
import { RegistrationProvider } from "@/features/registrations/RegistrationProvider";
import { unconfiguredRegistrationService } from "@/features/registrations/composition";

const RegistrationDevHost = import.meta.env.DEV
  ? lazy(() => import("@/dev/RegistrationDevHost"))
  : null;

export default function App() {
  return (
    <BrowserRouter>
      {RegistrationDevHost ? (
        <Suspense
          fallback={
            <p role="status" className="p-6">
              Đang chuẩn bị bản thử HM6…
            </p>
          }
        >
          <RegistrationDevHost>
            <AppRoutes />
          </RegistrationDevHost>
        </Suspense>
      ) : (
        <RegistrationProvider
          session={{ status: "guest" }}
          service={unconfiguredRegistrationService}
          onLogout={() => undefined}
        >
          <AppRoutes />
        </RegistrationProvider>
      )}
    </BrowserRouter>
  );
}
