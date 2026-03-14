import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

export default function Layout() {
  const { logout } = useAuth();
  const nav = useNavigate();

  return (
    <div className="container py-3">
      <header className="d-flex flex-wrap align-items-center justify-content-between mb-4 gap-2">
        <Link to="/" className="text-decoration-none">
          <span className="fs-5 fw-semibold">Thushara Enterprises</span>
          <span className="text-muted ms-2">Lead System</span>
        </Link>

        <nav className="d-flex flex-wrap gap-2">
          <NavLink className="btn btn-outline-primary btn-sm" to="/">
            Dashboard
          </NavLink>
          <NavLink className="btn btn-outline-primary btn-sm" to="/leads">
            Leads
          </NavLink>
          <NavLink className="btn btn-outline-primary btn-sm" to="/followups/today">
            Today Follow-ups
          </NavLink>
          <NavLink className="btn btn-outline-primary btn-sm" to="/sales">
            Sales
          </NavLink>
          <button
            className="btn btn-outline-danger btn-sm"
            onClick={() => {
              logout();
              nav("/login");
            }}
          >
            Logout
          </button>
        </nav>
      </header>

      <Outlet />
    </div>
  );
}

