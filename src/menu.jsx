
import { useState } from "react";
import { NavLink } from "react-router-dom";

function Sidebar() {
    const [menuOpen, setMenuOpen] = useState(false);

    const closeMenu = () => setMenuOpen(false);

    return (
        <>
            <div className={`Sidebar ${menuOpen ? "mobile-open" : ""}`}>
                <div className="sidebar-header">
                    <h2>Welfare Admin</h2>

                    <button
                        className="menu-toggle"
                        onClick={() => setMenuOpen(!menuOpen)}
                        aria-label={menuOpen ? "Close menu" : "Open menu"}
                        aria-expanded={menuOpen}
                    >
                        {menuOpen ? (
                            <span>&times;</span>
                        ) : (
                            <span>&#9776;</span>
                        )}
                    </button>
                </div>

                <ul>
                    <li>
                        <NavLink to="/" onClick={closeMenu}>
                            Dashboard
                        </NavLink>
                    </li>

                    <li>
                        <NavLink to="/category" onClick={closeMenu}>
                            Category-wise Hostels
                        </NavLink>
                    </li>

                    <li>
                        <NavLink to="/class" onClick={closeMenu}>
                            Class-wise Boarders
                        </NavLink>
                    </li>

                    <li>
                        <NavLink to="/society" onClick={closeMenu}>
                            Society-wise Report
                        </NavLink>
                    </li>
                </ul>
            </div>

            {menuOpen && (
                <div
                    className="sidebar-overlay"
                    onClick={closeMenu}
                />
            )}
        </>
    );
}

export default Sidebar;
