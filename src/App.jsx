import React from 'react';
import { BrowserRouter, Outlet, Route, Routes } from 'react-router-dom';
import { ScratchProvider } from './context/ScratchContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import AuthModal from './components/AuthModal';
import HomePage from './pages/HomePage';
import JoinPage from './pages/JoinPage';
import EditorPage from './pages/EditorPage';
import ProjectPreviewPage from './pages/ProjectPreviewPage';
import ExploreSearchPage from './pages/ExploreSearchPage';
import StudioPage from './pages/StudioPage';
import IdeasPage from './pages/IdeasPage';
import MyStuffPage from './pages/MyStuffPage';
import AccountSettingsPage from './pages/AccountSettingsPage';
import { InfoPage, MessagesPage, ProfilePage } from './pages/ProfileMessagesInfoPages';

function SiteShell() {
  return (
    <div className="page-shell">
      <Navbar />
      <main className="page-main">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <ScratchProvider>
      <BrowserRouter>
        <AuthModal />
        <Routes>
          {/* Full-screen Join Scratch flow */}
          <Route path="/join" element={<JoinPage />} />

          {/* Full-screen Scratch 3.0 IDE routes (has its own official Scratch menu bar) */}
          <Route path="/projects/editor" element={<EditorPage />} />
          <Route path="/create" element={<EditorPage />} />
          <Route path="/projects/:id/editor" element={<EditorPage />} />

          {/* Community website routes with Scratch Navbar & Footer */}
          <Route element={<SiteShell />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/projects/:id" element={<ProjectPreviewPage />} />
            <Route path="/explore" element={<ExploreSearchPage />} />
            <Route path="/search" element={<ExploreSearchPage />} />
            <Route path="/studios/:id" element={<StudioPage />} />
            <Route path="/ideas" element={<IdeasPage />} />
            <Route path="/mystuff" element={<MyStuffPage />} />
            <Route path="/accounts/settings" element={<AccountSettingsPage />} />
            <Route path="/users/:id" element={<ProfilePage />} />
            <Route path="/messages" element={<MessagesPage />} />
            <Route path="/about" element={<InfoPage />} />
            <Route path="/parents" element={<InfoPage />} />
            <Route path="/educators" element={<InfoPage />} />
            <Route path="/credits" element={<InfoPage />} />
            <Route path="/download" element={<InfoPage />} />
            <Route path="/community_guidelines" element={<InfoPage />} />
            <Route path="*" element={<HomePage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ScratchProvider>
  );
}
