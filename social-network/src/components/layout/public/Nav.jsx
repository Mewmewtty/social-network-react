import React from 'react';
import { NavLink } from 'react-router-dom';

/* Public navigation (login, register) */
export const Nav = ({ mobile = false, onNavigate = () => { } }) => {
  const listClasses = mobile
    ? 'flex flex-col items-start gap-4 text-sm'
    : 'flex items-center gap-6 text-sm';

  const linkClasses = 'flex items-center gap-2 text-muted hover:text-brand transition';

  return (
    <nav>
      <ul className={listClasses}>
        <li>
          <NavLink
            to="/login"
            onClick={onNavigate}
            className={linkClasses}
          >
            <i className="fa-solid fa-user" />
            <span>Login</span>
          </NavLink>
        </li>
        <li>
          <NavLink
            to="/register"
            onClick={onNavigate}
            className={linkClasses}
          >
            <i className="fa-solid fa-sign-in" />
            <span>Sign up</span>
          </NavLink>
        </li>
      </ul>
    </nav>
  );
};
