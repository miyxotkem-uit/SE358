import { BrowserRouter } from "react-router-dom";
import { AppRoutes } from "@/routes/AppRoutes";
import { VolunteerSessionProvider } from "@/features/auth/VolunteerSessionProvider";
import { createBrowserServices } from "@/features/auth/composition";
import PermissionHost from "@/features/permissions/PermissionHost";

const { auth, permissions } = createBrowserServices();

export default function App() {
  return (
    <BrowserRouter>
      <VolunteerSessionProvider port={auth}>
        <PermissionHost service={permissions}>
          <AppRoutes />
        </PermissionHost>
      </VolunteerSessionProvider>
    </BrowserRouter>
  );
}
