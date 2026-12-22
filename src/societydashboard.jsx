
import { useState, useEffect } from "react";

import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip,
    CartesianGrid,
    ResponsiveContainer,
    Legend
} from "recharts";

function SocietyDashboard() {

    const [societyData, setSocietyData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [syncing, setSyncing] = useState(false);
    const [syncMessage, setSyncMessage] = useState("");

    // Fetch Society Data from Backend
    const fetchSocieties = async () => {
        try {
            const response = await fetch(
                "https://telangana-welfare-dashboard-1.onrender.com/api/societies"
            );

            if (!response.ok) {
                throw new Error("API request failed");
            }

            const data = await response.json();

            console.log("Society Data:", data);

            setSocietyData(data.data || []);
            setError("");

        } catch (error) {
            console.log("API Error:", error);
            setError("Unable to load society data.");
        }
    };

    // Load Data When Component Mounts
    useEffect(() => {

        fetchSocieties().finally(() => {
            setLoading(false);
        });

    }, []);

    // Synchronize Data from Telangana API
    const handleSync = async () => {

        try {
            setSyncing(true);
            setSyncMessage("");
            setError("");

            // Call Sync API
            const response = await fetch(
                "https://telangana-welfare-dashboard-1.onrender.com/api/societies/sync",
                {
                    method: "POST"
                }
            );

            if (!response.ok) {
                throw new Error("Synchronization failed");
            }

            const result = await response.json();

            console.log("Sync Result:", result);

            // Fetch Updated Data from MongoDB
            await fetchSocieties();

            setSyncMessage(
                `Successfully synchronized ${result.totalRecordsReceived} societies!`
            );

        } catch (error) {
            console.log("Sync Error:", error);
            setError(error.message);

        } finally {
            setSyncing(false);
        }
    };

    // Calculate Totals
    const totalHostels = societyData.reduce(
        (total, item) => total + Number(item.hostel_total || 0), 0
    );

    const totalBoarders = societyData.reduce(
        (total, item) => total + Number(item.boarder_total || 0), 0
    );

    const completedHostels = societyData.reduce(
        (total, item) => total + Number(item.hostel_profile_completed || 0), 0
    );

    const pendingHostels = societyData.reduce(
        (total, item) => total + Number(item.hostel_profile_pending || 0), 0
    );

    return (

        <div className="category-dashboard">

            {/* Header */}
            <div className="category-header">

                <div>
                    <h1>Society Wise Work Progress</h1>
                    <p>
                        Overview of hostel and boarder progress across societies
                    </p>
                </div>

                <div style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "15px"
                }}>

                    <button
                        onClick={handleSync}
                        disabled={syncing}
                        style={{
                            padding: "10px 18px",
                            backgroundColor: syncing ? "#94a3b8" : "#2563eb",
                            color: "white",
                            border: "none",
                            borderRadius: "8px",
                            cursor: syncing ? "not-allowed" : "pointer",
                            fontWeight: "600"
                        }}
                    >
                        {syncing ? "Syncing..." : "Sync Data"}
                    </button>

                    <div className="live-indicator">
                        <span></span> Live Data
                    </div>

                </div>

            </div>

            {/* Sync Success Message */}
            {syncMessage && (
                <p style={{
                    color: "green",
                    fontWeight: "600"
                }}>
                    {syncMessage}
                </p>
            )}

            {/* Summary Cards */}
            <div className="category-summary">

                <div className="summary-card">
                    <h3>Total Societies</h3>
                    <h2>{societyData.length}</h2>
                    <p>Registered societies</p>
                </div>

                <div className="summary-card">
                    <h3>Total Hostels</h3>
                    <h2>{totalHostels.toLocaleString("en-IN")}</h2>
                    <p>Across all societies</p>
                </div>

                <div className="summary-card">
                    <h3>Total Boarders</h3>
                    <h2>{totalBoarders.toLocaleString("en-IN")}</h2>
                    <p>Across all societies</p>
                </div>

                <div className="summary-card">
                    <h3>Completed Hostel Profiles</h3>
                    <h2>{completedHostels.toLocaleString("en-IN")}</h2>
                    <p>
                        Pending: {pendingHostels.toLocaleString("en-IN")}
                    </p>
                </div>

            </div>

            {/* Chart */}
            <div className="category-chart-card">

                <div className="chart-header">

                    <div>
                        <h2>Society-wise Hostel Progress</h2>
                        <p>Completed and pending hostel profiles</p>
                    </div>

                    <span className="category-count">
                        {societyData.length} Societies
                    </span>

                </div>

                {loading ? (

                    <p className="loading-message">
                        Loading society data...
                    </p>

                ) : error ? (

                    <p className="error-message">{error}</p>

                ) : societyData.length > 0 ? (

                    <div className="chart-container">

                        <ResponsiveContainer width="100%" height="100%">

                            <BarChart
                                data={societyData}
                                layout="vertical"
                                margin={{
                                    top: 15,
                                    right: 35,
                                    left: 20,
                                    bottom: 15
                                }}
                            >

                                <CartesianGrid
                                    stroke="#e2e8f0"
                                    strokeDasharray="3 3"
                                    horizontal={false}
                                />

                                <XAxis
                                    type="number"
                                    tick={{
                                        fill: "#64748b",
                                        fontSize: 12
                                    }}
                                    axisLine={false}
                                    tickLine={false}
                                />

                                <YAxis
                                    type="category"
                                    dataKey="society_id"
                                    width={120}
                                    tick={{
                                        fill: "#334155",
                                        fontSize: 11
                                    }}
                                    axisLine={false}
                                    tickLine={false}
                                />

                                <Tooltip />

                                <Legend />

                                <Bar
                                    dataKey="hostel_profile_completed"
                                    name="Completed"
                                    fill="#16a34a"
                                    barSize={16}
                                />

                                <Bar
                                    dataKey="hostel_profile_pending"
                                    name="Pending"
                                    fill="#ea580c"
                                    barSize={16}
                                />

                            </BarChart>

                        </ResponsiveContainer>

                    </div>

                ) : (

                    <p>No society data available.</p>

                )}

            </div>

        </div>
    );
}

export default SocietyDashboard;
