import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import PublicOnlyRoute from './PublicOnlyRoute';
import AppLayout from '@/components/layout/AppLayout';
import Landing from '@/pages/Landing';
import Login from '@/pages/auth/Login';
import Register from '@/pages/auth/Register';
import ForgotPassword from '@/pages/auth/ForgotPassword';
import Dashboard from '@/pages/Dashboard';
import Spinner from '@/components/common/Spinner';

// Heavy / less-frequent pages are code-split to keep the initial bundle small.
const Calendar = lazy(() => import('@/pages/Calendar'));
const Topics = lazy(() => import('@/pages/Topics'));
const TopicDetails = lazy(() => import('@/pages/TopicDetails'));
const Subjects = lazy(() => import('@/pages/Subjects'));
const Statistics = lazy(() => import('@/pages/Statistics'));
const Settings = lazy(() => import('@/pages/Settings'));

function Lazy({ children }) {
  return (
    <Suspense
      fallback={
        <div className="flex h-64 items-center justify-center text-primary">
          <Spinner size={28} />
        </div>
      }
    >
      {children}
    </Suspense>
  );
}

export default function AppRouter() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<Landing />} />
      <Route
        path="/login"
        element={
          <PublicOnlyRoute>
            <Login />
          </PublicOnlyRoute>
        }
      />
      <Route
        path="/register"
        element={
          <PublicOnlyRoute>
            <Register />
          </PublicOnlyRoute>
        }
      />
      <Route path="/forgot-password" element={<ForgotPassword />} />

      {/* Protected app shell */}
      <Route
        path="/app"
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Dashboard />} />
        <Route
          path="topics"
          element={
            <Lazy>
              <Topics />
            </Lazy>
          }
        />
        <Route
          path="topics/:id"
          element={
            <Lazy>
              <TopicDetails />
            </Lazy>
          }
        />
        <Route
          path="subjects"
          element={
            <Lazy>
              <Subjects />
            </Lazy>
          }
        />
        <Route
          path="calendar"
          element={
            <Lazy>
              <Calendar />
            </Lazy>
          }
        />
        <Route
          path="statistics"
          element={
            <Lazy>
              <Statistics />
            </Lazy>
          }
        />
        <Route
          path="settings"
          element={
            <Lazy>
              <Settings />
            </Lazy>
          }
        />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
