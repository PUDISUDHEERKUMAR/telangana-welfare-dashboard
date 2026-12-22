
import "./App.css";

import {
    BrowserRouter,
    Routes,
    Route
} from "react-router-dom";

import Sidebar from "./menu";
import Dashboard from "./Dashboard";
import CategoryDashboard from "./categorydashboards";
import ClassDashboard from "./classdashboard"; 
import SocietyDashboard from "./societydashboard";

function App() {
    return (
        <BrowserRouter>
            <div className="App-container">

                <Sidebar />

                <div className="Main-content">
                      <Routes>
                        <Route path="/" element={<Dashboard />} />
                        <Route path="/category" element={<CategoryDashboard />} />
                        <Route path="/class" element={<ClassDashboard />} />
                        <Route path="/society" element={<SocietyDashboard />} />
                    </Routes>
                </div>
            </div>
        </BrowserRouter>
    );
}

export default App;
