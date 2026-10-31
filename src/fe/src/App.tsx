import { BrowserRouter } from "react-router-dom";
import { AppRoutes } from "@/routes/AppRoutes";
import { VolunteerSessionProvider } from "@/features/auth/VolunteerSessionProvider";
import { createBrowserAuth } from "@/features/auth/composition";

const auth = createBrowserAuth();

export default function App() {
  return (
    <BrowserRouter>
      <VolunteerSessionProvider port={auth}>
        <AppRoutes />
      </VolunteerSessionProvider>
    </BrowserRouter>
  );
}
