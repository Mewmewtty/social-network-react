import React from 'react';
import avatar from '../../../assets/img/user.png';
import { NavLink, Link } from 'react-router-dom';
import useAuth from '../../../hooks/useAuth';
import { Global } from '../../../helpers/Global';

/* Navigation for logged-in users (feed, people, profile, settings, etc.) */
export const Nav = ({ mobile = false, onNavigate = () => {} }) => {
  const { auth } = useAuth();
  const myId = auth?.id;

  /* Common link classes */
  const linkBase = "flex items-center gap-2 text-sm transition";
  const linkDefault = "text-muted hover:text-brand";
  const linkActive = "text-brand";

  /* Helpers to switch layout per mode */
  const ulPrimaryClass = mobile
    ? "flex flex-col gap-1 px-2 py-2"        // stacked list (mobile)
    : "flex items-center gap-6 text-sm";     // horizontal (desktop)

  const ulRightClass = mobile
    ? "flex flex-col gap-1 px-2 py-2 border-t border-border" // stacked with divider (mobile)
    : "flex items-center gap-4";                              // horizontal (desktop)

  const linkItemClass = mobile
    ? "px-3 py-2 rounded-md"               // larger touch target (mobile)
    : "";                                   // no extra paddings (desktop)

  const avatarClass = mobile
    ? "size-9 rounded-full object-cover"
    : "size-10 rounded-full object-cover !inline mr-2 align-middle";

  if (mobile) {
    /* Mobile stacked menu */
    return (
      <nav className="p-2">
        {/* User row */}
        <Link
          to={myId ? `/user/profile/${encodeURIComponent(myId)}` : '/user/feed'}
          onClick={onNavigate}
          className="flex items-center gap-3 px-3 py-3 border-b border-border"
        >
          <img
            src={auth?.image && auth.image !== "default.png"
                  ? `${Global.url}user/avatar/${auth.image}`
                  : avatar}
            className={avatarClass}
            alt="Avatar"
          />
          <div className="flex-1">
            <p className="text-sm font-medium text-text leading-tight">{auth?.nick}</p>
            <p className="text-xs text-muted leading-tight">{auth?.email}</p>
          </div>
        </Link>

        {/* Primary links (vertical) */}
        <ul className={ulPrimaryClass}>
          <li>
            <NavLink
              to="/user/feed"
              onClick={onNavigate}
              className={({ isActive }) =>
                `${linkBase} ${linkItemClass} ${isActive ? linkActive : linkDefault}`
              }
            >
              <i className="fa-solid fa-list" />
              <span>Timeline</span>
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/user/people"
              onClick={onNavigate}
              className={({ isActive }) =>
                `${linkBase} ${linkItemClass} ${isActive ? linkActive : linkDefault}`
              }
            >
              <i className="fa-solid fa-user" />
              <span>People</span>
            </NavLink>
          </li>
        </ul>

        {/* Secondary links (vertical) */}
        <ul className={ulRightClass}>
          <li>
            <NavLink
              to="/user/settings"
              onClick={onNavigate}
              className={({ isActive }) =>
                `${linkBase} ${linkItemClass} ${isActive ? linkActive : linkDefault}`
              }
            >
              <i className="fa-solid fa-gear" />
              <span>Settings</span>
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/user/logout"
              onClick={onNavigate}
              className={`${linkBase} ${linkItemClass} ${linkDefault}`}
            >
              <i className="fa-solid fa-arrow-right-from-bracket" />
              <span>Log out</span>
            </NavLink>
          </li>
        </ul>
      </nav>
    );
  }

  /* Desktop horizontal menu */
  return (
    <nav className="flex items-center justify-between w-full">
      {/* Left navigation list */}
      <ul className={ulPrimaryClass}>
        <li>
          <NavLink
            to="/user/feed"
            className={({ isActive }) =>
              `${linkBase} ${isActive ? linkActive : linkDefault}`
            }
          >
            <i className="fa-solid fa-list"></i>
            <span>Timeline</span>
          </NavLink>
        </li>

        <li>
          <NavLink
            to="/user/people"
            className={({ isActive }) =>
              `${linkBase} ${isActive ? linkActive : linkDefault}`
            }
          >
            <i className="fa-solid fa-user"></i>
            <span>People</span>
          </NavLink>
        </li>
      </ul>

      {/* Right navigation list */}
      <ul className={ulRightClass}>
        <li className="flex flex-row">
          <NavLink
            to={myId ? `/user/profile/${encodeURIComponent(myId)}` : '/user/feed'}
            className="block text-muted hover:text-brand"
          >
            {auth?.image && auth.image !== "default.png" ? (
              <img
                src={`${Global.url}user/avatar/${auth.image}`}
                className={avatarClass}
                alt="Avatar"
              />
            ) : (
              <img
                src={avatar}
                className={avatarClass}
                alt="Avatar"
              />
            )}
            <span className="text-sm font-medium align-middle ml-2">{auth?.nick}</span>
          </NavLink>
        </li>

        <li>
          <NavLink
            to="/user/logout"
            className={`${linkBase} ${linkDefault}`}
          >
            <i className="fa-solid fa-arrow-right-from-bracket"></i>
            <span>Log out</span>
          </NavLink>
        </li>

        <li>
          <NavLink
            to="/user/settings"
            className={`${linkBase} ${linkDefault}`}
          >
            <i className="fa-solid fa-gear"></i>
            <span>Settings</span>
          </NavLink>
        </li>
      </ul>
    </nav>
  );
};
