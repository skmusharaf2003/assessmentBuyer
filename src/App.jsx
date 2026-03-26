import { Navigate, Route, Routes } from 'react-router-dom';
import UserDashboard from './components/UserDashboard';
import UserDetail from './components/UserDetail';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<UserDashboard />} />
      <Route path="/users/:id" element={<UserDetail />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
