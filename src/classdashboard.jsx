
import { useState, useEffect } from "react";

import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip,
    CartesianGrid,
    ResponsiveContainer,
    LabelList
} from "recharts";

function ClassDashboard() {
    const [classData, setClassData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [syncing, setSyncing] = useState(false);
    const [error, setError] = useState("");
    const [syncMessage, setSyncMessage] = useState("");
    const [isMobile, setIsMobile] = useState(window.innerWidth <= 600);

    useEffect(() => {
        const handleResize = () => {
            setIsMobile(window.innerWidth <= 600);
        };

        window.addEventListener("resize", handleResize);

        return () => window.removeEventListener("resize", handleResize);
    }, []);

    const fetchClassData = async () => {
        const response = await fetch(
            "https://telangana-welfare-dashboard-1.onrender.com/api/classes"
        );

        if (!response.ok) {
            throw new Error("Unable to fetch class data");
        }

        const result = await response.json();

        console.log("Class Data from MongoDB:", result);

        setClassData(result.data || []);
    };

    useEffect(() => {
        fetchClassData()
            .catch(error => {
                console.log("Class Error:", error);
                setError(error.message);
            })
            .finally(() => {
                setLoading(false);
            });
    }, []);

    const handleSync = async () => {
        try {
            setSyncing(true);
            setError("");
            setSyncMessage("");

            const response = await fetch(
                "https://telangana-welfare-dashboard-1.onrender.com/api/classes/sync",
                {
                    method: "POST"
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || result.message || "Sync failed");
            }

            await fetchClassData();
            setSyncMessage("Class data synchronized successfully!");
        } catch (error) {
            console.log("Sync Error:", error);
            setError(error.message);
        } finally {
            setSyncing(false);
        }
    };

    const totalStudents = classData.reduce(
        (total, item) => total + Number(item.student_count || 0),
        0
    );

    const chartHeight = isMobile
        ? Math.max(350, classData.length * 42 + 60)
        : Math.max(450, classData.length * 45 + 70);

    return (
        <div className="category-dashboard">
            <div className="category-header">
                <div>
                    <h1>Class Wise Boarders</h1>
                    <p>Overview of boarder distribution across classes</p>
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
                    <h3>Total Classes</h3>
                    <h2>{classData.length}</h2>
                    <p>Available class categories</p>
                </div>

                <div className="summary-card">
                    <h3>Total Boarders</h3>
                    <h2>{totalStudents.toLocaleString("en-IN")}</h2>
                    <p>Across all classes</p>
                </div>
            </div>

            <div className="category-chart-card">
                <div className="chart-header">
                    <div>
                        <h2>Class-wise Boarder Distribution</h2>
                        <p>Number of students in each class</p>
                    </div>

                    <span className="category-count">
                        {classData.length} Classes
                    </span>
                </div>

                {loading ? (
                    <p className="loading-message">
                        Loading class data...
                    </p>
                ) : error ? (
                    <p className="error-message">{error}</p>
                ) : classData.length > 0 ? (
                    <div
                        className="chart-container"
                        style={{ height: `${chartHeight}px` }}
                    >
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart
                                data={classData}
                                layout="vertical"
                                margin={{
                                    top: 15,
                                    right: isMobile ? 12 : 55,
                                    left: 5,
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
                                        fontSize: isMobile ? 10 : 12
                                    }}
                                    axisLine={false}
                                    tickLine={false}
                                />

                                <YAxis
                                    type="category"
                                    dataKey="class"
                                    width={isMobile ? 85 : 150}
                                    tick={{
                                        fill: "#334155",
                                        fontSize: isMobile ? 10 : 12
                                    }}
                                    axisLine={false}
                                    tickLine={false}
                                    interval={0}
                                    tickFormatter={(value) =>
                                        isMobile && String(value).length > 12
                                            ? `${String(value).slice(0, 12)}...`
                                            : value
                                    }
                                />

                                <Tooltip
                                    formatter={(value) => [
                                        Number(value).toLocaleString("en-IN"),
                                        "Boarders"
                                    ]}
                                />

                                <Bar
                                    dataKey="student_count"
                                    fill="#2563eb"
                                    barSize={isMobile ? 18 : 24}
                                    radius={[0, 5, 5, 0]}
                                >
                                    {!isMobile && (
                                        <LabelList
                                            dataKey="student_count"
                                            position="right"
                                            fill="#334155"
                                            fontSize={11}
                                            formatter={(value) =>
                                                Number(value).toLocaleString("en-IN")
                                            }
                                        />
                                    )}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                ) : (
                    <p>No class data available.</p>
                )}
            </div>
        </div>
    );
}

export default ClassDashboard;
