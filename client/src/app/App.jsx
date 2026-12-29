import { BrowserRouter, Route, Routes, useLocation, useMatch, useNavigate } from "react-router";
import { AuthProvider, useAuth } from "../context/AuthContext.jsx";
import { UserDataProvider, useUserData } from "../context/UserDataContext.jsx";
import { UserProvider } from "../context/UserContext.jsx";
import { UserPreferencesProvider } from "../context/UserPreferences.jsx";
import FileViewer from "../pages/FileViewer/FileViewer.jsx";
import GroupSettingsPage from "../pages/GroupSettings/GroupSettingsPage.jsx";
import HomePage from "../pages/Home/HomePage.jsx";
import LoginPage from "../pages/Login/LoginPage.jsx";
import MyFilesPage from "../pages/MyFiles/MyFilesPage.jsx";
import NotFound from "../pages/NotFound/NotFound.jsx";
import SettingsPage from "../pages/Settings/SettingsPage.jsx";
import SharedPage from "../pages/Shared/SharedPage.jsx";
import TrashPage from "../pages/Trash/TrashPage.jsx";
import { findFile } from "../utils/files.js";
import { filePath, filesPath } from "../utils/route.js";
import RequireUser from "./RequireUser.jsx";
import Workspace from "./Workspace.jsx";
import { usePageChange } from "./usePageChange.js";

function Pages() {
  const location = useLocation();
  const navigate = useNavigate();
  const { status } = useAuth();
  const { contents, sharedItems } = useUserData();
  const fileId = useMatch("/file/:fileId")?.params.fileId;

  // An open file covers the page it was opened from. A direct link has none, so it gets its folder.
  const { from } = location.state ?? {};
  let page = location.pathname + location.search;
  if (fileId) {
    const file = findFile([...contents.items, ...sharedItems], fileId);
    const root = sharedItems.includes(file) ? "/shared" : "/";
    page = from ?? filesPath(root, { folder: file?.parent });
  }
  usePageChange(page.split("?")[0], Boolean(fileId));

  return (
    <>
      <Routes location={page}>
        <Route path="/login" element={<LoginPage />} />
        <Route element={<RequireUser />}>
          <Route element={<Workspace />}>
            <Route path="/" element={<MyFilesPage />} />
            <Route path="/home" element={<HomePage />} />
            <Route path="/shared" element={<SharedPage />} />
            <Route path="/trash" element={<TrashPage />} />
            <Route path="/group-settings" element={<GroupSettingsPage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Route>
        </Route>
        <Route element={<Workspace />}>
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
      {fileId && status === "signed-in" && (
        <FileViewer
          fileId={fileId}
          order={location.state?.order}
          onShow={(id) => navigate(filePath(id), { replace: true, state: location.state })}
          onClose={() => (from ? navigate(-1) : navigate(page, { replace: true }))}
        />
      )}
    </>
  );
}

export default function App({
  authState,
  authRoutes,
  account,
  DataProvider = UserDataProvider,
  data,
}) {
  // The search box shows what the address says. As a transition, typing would lag behind.
  return (
    <BrowserRouter useTransitions={false}>
      <AuthProvider state={authState} routes={authRoutes}>
        <UserProvider user={account}>
          <UserPreferencesProvider>
            <DataProvider {...data}>
              <Pages />
            </DataProvider>
          </UserPreferencesProvider>
        </UserProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
