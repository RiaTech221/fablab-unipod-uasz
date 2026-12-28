import React from 'react';
import { CartDrawer, Footer, Navbar, ToastContainer } from './components/Layout';
import { AppProvider, useApp } from './context/AppContext';
import { AboutPage } from './pages/AboutPage';
import { AdminDashboard } from './pages/AdminDashboard';
import { AuthPage } from './pages/AuthPage';
import { CatalogPage } from './pages/CatalogPage';
import { ContactPage } from './pages/ContactPage';
import { DesignsPage } from './pages/DesignsPage';
import { ForumPage } from './pages/ForumPage';
import { HomePage } from './pages/HomePage';
import { MachinesPage } from './pages/MachinesPage';
import { StudentDashboard } from './pages/StudentDashboard';
import { TrainerDashboard } from './pages/TrainerDashboard';

const AppShell: React.FC = () => {
  const { view } = useApp();
  const isFullscreenWorkspace = view === 'auth' || view === 'my-courses' || view === 'trainer' || view === 'admin';

  return (
    <>
      {!isFullscreenWorkspace && <Navbar />}

      {view === 'home' && <HomePage />}
      {view === 'catalog' && <CatalogPage />}
      {view === 'about' && <AboutPage />}
      {view === 'designs' && <DesignsPage />}
      {view === 'machines' && <MachinesPage />}
      {view === 'forum' && <ForumPage />}
      {view === 'contact' && <ContactPage />}
      {view === 'auth' && <AuthPage />}
      {view === 'my-courses' && <StudentDashboard />}
      {view === 'trainer' && <TrainerDashboard />}
      {view === 'admin' && <AdminDashboard />}

      {!isFullscreenWorkspace && <Footer />}
      <CartDrawer />
      <ToastContainer />
    </>
  );
};

export const App: React.FC = () => (
  <AppProvider>
    <AppShell />
  </AppProvider>
);

export default App;
