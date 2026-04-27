import { Film, Heart, Search, UserCircle } from "lucide-react";
import { NavLink, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Layout({ children }) {
  const { user, logout } = useAuth();

  return (
    <>
      <header className="site-header">
        <Link className="brand" to="/">
          <span className="brand-mark">
            <Film size={24} />
          </span>
          <span>Movie Magic</span>
        </Link>
        <nav className="site-nav" aria-label="Primary navigation">
          <NavLink to="/search">
            <Search size={18} />
            Search
          </NavLink>
          <NavLink to="/favorites">
            <Heart size={18} />
            Favorites
          </NavLink>
          <NavLink to="/profile">
            <UserCircle size={18} />
            Profile
          </NavLink>
        </nav>
        <div className="auth-actions">
          {user ? (
            <button className="ghost-button" onClick={logout}>
              Sign out
            </button>
          ) : (
            <Link className="primary-button compact" to="/login">
              Sign in
            </Link>
          )}
        </div>
      </header>
      {children}
    </>
  );
}
