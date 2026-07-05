import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { lazy, Suspense } from 'react';

import Navbar from './components/Navbar';
import Login from './pages/Login';
import Register from './pages/Register';
import About from './pages/About';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import NotFound from './pages/NotFound';
import TaskDetail from './features/tasks/TaskDetail';
import ProtectedRoute from './components/ProtectedRoute';
import { useTheme } from './context/ThemeContext';

const Reports = lazy(() => import('./pages/Reports'));

function App() {
  const { theme } = useTheme();

  return (
    <div data-theme={theme}>
      <BrowserRouter>
        <Routes>
          {/* Public routes - no sidebar */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/about" element={<About />} />

          {/* Protected/dashboard routes - with sidebar layout */}
          <Route
            path="/dashboard"
            element={
              <div className="app-shell">
                <Navbar />
                <main className="main-content">
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                </main>
              </div>
            }
          />
          <Route
            path="/profile"
            element={
              <div className="app-shell">
                <Navbar />
                <main className="main-content">
                  <ProtectedRoute>
                    <Profile />
                  </ProtectedRoute>
                </main>
              </div>
            }
          />
          <Route
            path="/projects/:id"
            element={
              <div className="app-shell">
                <Navbar />
                <main className="main-content">
                  <ProtectedRoute>
                    <TaskDetail />
                  </ProtectedRoute>
                </main>
              </div>
            }
          />
          <Route
            path="/reports"
            element={
              <div className="app-shell">
                <Navbar />
                <main className="main-content">
                  <Suspense fallback={<p className="state-message">Loading Reports...</p>}>
                    <Reports />
                  </Suspense>
                </main>
              </div>
            }
          />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;