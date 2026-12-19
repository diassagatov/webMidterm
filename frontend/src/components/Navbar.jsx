import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <span className="logo">Flashcards</span>
      <NavLink to="/" end>Cards</NavLink>
      {user && <NavLink to="/words">My words</NavLink>}
      {user && <NavLink to="/history">History</NavLink>}
      <span className="spacer" />
      {user ? (
        <>
          <span className="muted">{user.username}</span>
          <button className="link" onClick={handleLogout}>Log out</button>
        </>
      ) : (
        <>
          <NavLink to="/login">Log in</NavLink>
          <NavLink to="/signup">Sign up</NavLink>
        </>
      )}
    </nav>
  );
}
