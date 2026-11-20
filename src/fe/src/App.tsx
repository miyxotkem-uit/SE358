import { lazy, Suspense, useMemo, type ReactNode } from "react";
import { BrowserRouter } from "react-router-dom";
import { AppRoutes } from "@/routes/AppRoutes";
import { VolunteerSessionProvider } from "@/features/auth/VolunteerSessionProvider";
import { createBrowserServices } from "@/features/auth/composition";
import { useVolunteerSession } from "@/features/auth/session-context";
import PermissionHost from "@/features/permissions/PermissionHost";
import { RegistrationProvider } from "@/features/registrations/RegistrationProvider";
import { registrationSessionFromAuth } from "@/features/registrations/composition";

const {
  auth,
  permissions,
  registrations,
  campaignManagement,
  shiftManagement,
  operations,
  schedule,
} = createBrowserServices();

const RegistrationDevHost =
  import.meta.env.DEV &&
  (import.meta.env.VITE_REGISTRATION_MODE === "mock" ||
    import.meta.env.VITE_USE_MOCK === "true")
    ? lazy(() => import("@/dev/RegistrationDevHost"))
    : null;

function RegistrationHost({ children }: { children: ReactNode }) {
  const { session, logout } = useVolunteerSession();
  const registrationSession = useMemo(
    () =>
      registrationSessionFromAuth({
        status: session.status,
        profile:
          session.status === "active"
            ? { id: session.profile.id, fullName: session.profile.fullName }
            : undefined,
      }),
    [session],
  );

  if (RegistrationDevHost) {
    return (
      <Suspense
        fallback={
          <p role="status" className="p-6">
            Đang chuẩn bị bản thử HM6…
          </p>
        }
      >
        <RegistrationDevHost>{children}</RegistrationDevHost>
      </Suspense>
    );
  }

  return (
    <RegistrationProvider
      session={registrationSession}
      service={registrations}
      onLogout={() => {
        void logout();
      }}
    >
      {children}
    </RegistrationProvider>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <VolunteerSessionProvider port={auth}>
        <PermissionHost service={permissions}>
          <RegistrationHost>
            <AppRoutes
              campaignManagement={campaignManagement}
              shiftManagement={shiftManagement}
              operations={operations}
              schedule={schedule}
            />
          </RegistrationHost>
        </PermissionHost>
      </VolunteerSessionProvider>
    </BrowserRouter>
  );
}
