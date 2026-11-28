import { Navigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import Loading from './Loading';
import type { ReactNode } from 'react';

interface ProtectedRouteProps {
  children: ReactNode;
  requireOrganizer?: boolean;
}

export default function ProtectedRoute({ children, requireOrganizer = false }: ProtectedRouteProps) {
  const { isAuthenticated, isOrganizer, isLoading } = useAuth();

  if (isLoading) return <Loading />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (requireOrganizer && !isOrganizer) return <Navigate to="/dashboard" replace />;

  return <>{children}</>;
}
