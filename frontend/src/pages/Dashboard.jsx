import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const onLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="card">
      <h2>Welcome, {user.name} 👋</h2>
      <p>You are logged in as <strong>{user.email}</strong>.</p>
      <p>This page is protected: only logged-in users can see it.</p>
      <button onClick={onLogout}>Log out</button>
    </div>
  );
}
