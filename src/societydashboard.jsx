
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
    const [isMobile, setIsMobile] = useState(window.innerWidth <= 600);

    useEffect(() => {
        const handleResize = () => {
            setIsMobile(window.innerWidth <= 600);
        };

        window.addEventListener("resize", handleResize);

        return () => window.removeEventListener("resize", handleResize);
    }, []);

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

    useEffect(() => {
        fetchSocieties().finally(() => {
            setLoading(false);
        });
    }, []);

    const handleSync = async () => {
        try {
            setSyncing(true);
            setSyncMessage("");
            setError("");

            const response = await fetch(
                "https://telangana-welfare-dashboard-1.onrender.com/api/societies/sync",
                {
                    method: "POST"
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || result.message || "Synchronization failed");
            }

            console.log("Sync Result:", result);

            await fetchSocieties();

            setSyncMessage(
                `Successfully synchronized ${result.totalRecordsReceived ?? societyData.length} societies!`
            );
        } catch (error) {
            console.log("Sync Error:", error);
            setError(error.message);
        } finally {
            setSyncing(false);
        }
    };

    const totalHostels = societyData.reduce(
        (total, item) => total + Number(item.hostel_total || 0),
        0
    );

    const totalBoarders = societyData.reduce(
        (total, item) => total + Number(item.boarder_total || 0),
        0
    );

    const completedHostels = societyData.reduce(
        (total, item) => total + Number(item.hostel_profile_completed || 0),
        0
    );

    const pendingHostels = societyData.reduce(
        (total, item) => total + Number(item.hostel_profile_pending || 0),
        0
    );

    const chartHeight = isMobile
        ? Math.max(450, societyData.length * 58 + 100)
        : Math.max(500, societyData.length * 55 + 100);

    return (
        <div className="category-dashboard">
            <div className="category-header">
                <div>
                    <h1>Society Wise Work Progress</h1>
                    <p>
                        Overview of hostel and boarder progress across societies
                    </p>
                </div>

                <div className="category-actions">
                    <button
                        className="sync-button"
                        onClick={handleSync}
                        disabled={syncing}
                    >
                        {syncing ? "Syncing..." : "Sync Data"}
                    </button>

                    <div className="live-indicator">
                        <span></span> Live Data
                    </div>
                </div>
            </div>

            {syncMessage && (
                <p className="sync-message">{syncMessage}</p>
            )}

            {error && (
                <p className="error-message">{error}</p>
            )}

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
                    <div
                        className="chart-container"
                        style={{ height: `${chartHeight}px` }}
                    >
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart
                                data={societyData}
                                layout="vertical"
                                margin={{
                                    top: 15,
                                    right: isMobile ? 10 : 35,
                                    left: 5,
                                    bottom: 20
                                }}
                                barGap={3}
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
                                        fontSize: isMobile ? 10 : 12
                                    }}
                                    axisLine={false}
                                    tickLine={false}
                                />

                                <YAxis
                                    type="category"
                                    dataKey="society_id"
                                    width={isMobile ? 75 : 120}
                                    tick={{
                                        fill: "#334155",
                                        fontSize: isMobile ? 9 : 11
                                    }}
                                    axisLine={false}
                                    tickLine={false}
                                    interval={0}
                                    tickFormatter={(value) =>
                                        isMobile && String(value).length > 10
                                            ? `${String(value).slice(0, 10)}...`
                                            : value
                                    }
                                />

                                <Tooltip
                                    formatter={(value) =>
                                        Number(value).toLocaleString("en-IN")
                                    }
                                />

                                <Legend
                                    wrapperStyle={{
                                        fontSize: isMobile ? "11px" : "13px",
                                        paddingTop: "10px"
                                    }}
                                />

                                <Bar
                                    dataKey="hostel_profile_completed"
                                    name="Completed"
                                    fill="#16a34a"
                                    barSize={isMobile ? 12 : 16}
                                    radius={[0, 4, 4, 0]}
                                />

                                <Bar
                                    dataKey="hostel_profile_pending"
                                    name="Pending"
                                    fill="#ea580c"
                                    barSize={isMobile ? 12 : 16}
                                    radius={[0, 4, 4, 0]}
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
