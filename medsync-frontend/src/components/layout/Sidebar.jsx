import { NavLink } from 'react-router-dom';

export default function Sidebar({ items }) {
  return (
    <div className="w-56 flex-shrink-0 bg-s900 py-5 px-3 min-h-full">
      {items.map((group, gi) => (
        <div key={gi}>
          {group.label && (
            <div className="text-xs font-semibold uppercase tracking-widest text-white/20 px-2.5 pt-3.5 pb-1.5">
              {group.label}
            </div>
          )}
          {group.links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                `flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-sm mb-0.5 transition-colors duration-150 ${
                  isActive
                    ? 'bg-p500/18 text-p300 font-medium'
                    : 'text-white/50 hover:text-white/75 hover:bg-white/5'
                }`
              }
            >
              {link.icon}
              <span>{link.label}</span>
              {link.badge != null && (
                <span className="ml-auto text-xs bg-p500 text-white px-1.5 py-0.5 rounded-full font-semibold">
                  {link.badge}
                </span>
              )}
            </NavLink>
          ))}
        </div>
      ))}
    </div>
  );
}
