import React from "react";
import { Link } from "react-router-dom";
import { LogOut, Sprout } from "lucide-react";
import "../styles/RoleDashboards.css";

function DashboardSidebar({
  roleLabel,
  userName,
  userEmail,
  items,
  activeItem,
  onSelect,
  onLogout,
  logoutLabel
}) {
  return (
    <aside className="role-sidebar">
      <Link to="/" className="role-sidebar-brand">
        <span className="role-sidebar-brand-icon"><Sprout size={24} /></span>
        <span>
          <strong>AgriConnect</strong>
          <small>{roleLabel}</small>
        </span>
      </Link>

      <div className="role-sidebar-profile">
        <span className="role-sidebar-avatar" aria-hidden="true">
          {(userName || roleLabel || "A").trim().charAt(0).toUpperCase()}
        </span>
        <span className="role-sidebar-user">
          <strong>{userName || roleLabel}</strong>
          {userEmail && <small>{userEmail}</small>}
        </span>
      </div>

      <nav className="role-sidebar-nav" aria-label={`${roleLabel} dashboard`}>
        {items.map(({ key, label, icon: Icon, count }) => (
          <button
            type="button"
            key={key}
            className={`role-sidebar-link${activeItem === key ? " active" : ""}`}
            aria-current={activeItem === key ? "page" : undefined}
            onClick={() => onSelect(key)}
          >
            {Icon && <Icon size={19} aria-hidden="true" />}
            <span>{label}</span>
            {count > 0 && <span className="role-sidebar-count">{count}</span>}
          </button>
        ))}
      </nav>

      <button type="button" className="role-sidebar-logout" onClick={onLogout}>
        <LogOut size={18} aria-hidden="true" />
        <span>{logoutLabel}</span>
      </button>
    </aside>
  );
}

export default DashboardSidebar;
