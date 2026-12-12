import { Route, Routes } from "react-router";
import "./App.css";
import "./admin.css";
import { RequireAuth } from "./auth/RequireAuth.tsx";
import { AdminLayout } from "./pages/admin/AdminLayout.tsx";
import { ExperiencesPage } from "./pages/admin/ExperiencesPage.tsx";
import { MessagesPage } from "./pages/admin/MessagesPage.tsx";
import { ProfilePage } from "./pages/admin/ProfilePage.tsx";
import { ProjectsPage } from "./pages/admin/ProjectsPage.tsx";
import { SkillsPage } from "./pages/admin/SkillsPage.tsx";
import { Login } from "./pages/Login.tsx";
import { NotFound } from "./pages/NotFound.tsx";
import { Portfolio } from "./pages/Portfolio.tsx";
import { ProjectPage } from "./pages/ProjectPage.tsx";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Portfolio />} />
      <Route path="/projetos/:slug" element={<ProjectPage />} />
      <Route path="/login" element={<Login />} />

      <Route element={<RequireAuth />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<ProfilePage />} />
          <Route path="projetos" element={<ProjectsPage />} />
          <Route path="skills" element={<SkillsPage />} />
          <Route path="experiencias" element={<ExperiencesPage />} />
          <Route path="mensagens" element={<MessagesPage />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;
