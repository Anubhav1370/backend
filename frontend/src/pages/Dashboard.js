import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import UserDashboard from './UserDashboard';
import DepartmentDashboard from './DepartmentDashboard';

export default function Dashboard() {
  const { role } = useAuth();
  if (role === 'ADMIN') return <Navigate to="/admin" replace />;
  if (role === 'DEPARTMENT_HEAD' || role === 'STAFF') return <DepartmentDashboard />;
  return <UserDashboard />;
}
