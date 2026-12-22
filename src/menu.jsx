
import { NavLink } from "react-router-dom";

function Sidebar() {
    return (
        <div className="Sidebar">
            <h2>Welfare Admin</h2>

            <ul>
                <li>
                    <NavLink to="/">Dashboard</NavLink>
                </li>

                <li>
                    <NavLink to="/category">
                        Category-wise Hostels
                    </NavLink>
                </li>

                <li>
                    <NavLink to="/class">
                        Class-wise Boarders
                    </NavLink>
                </li>

                <li>
                    <NavLink to="/society">
                        Society-wise Report
                    </NavLink>
                </li>
            </ul>
        </div>
    );
}

export default Sidebar;
