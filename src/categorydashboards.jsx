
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

function CategoryDashboard() {
    const [categoryData, setCategoryData] = useState([]);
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

        return () => {
            window.removeEventListener("resize", handleResize);
        };
    }, []);

    const fetchCategoryData = async () => {
        const response = await fetch(
            "https://telangana-welfare-dashboard-1.onrender.com/api/categories"
        );

        if (!response.ok) {
            throw new Error("Unable to fetch category data");
        }

        const result = await response.json();

        setCategoryData(result.data || []);
    };

    useEffect(() => {
        fetchCategoryData()
            .catch(error => {
                console.log("Category Error:", error);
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
                "https://telangana-welfare-dashboard-1.onrender.com/api/categories/sync",
                {
                    method: "POST"
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.error || result.message || "Synchronization failed"
                );
            }

            await fetchCategoryData();

            setSyncMessage("Category data synchronized successfully!");
        } catch (error) {
            console.log("Sync Error:", error);
            setError(error.message);
        } finally {
            setSyncing(false);
        }
    };

    const totalHostels = categoryData.reduce(
        (total, item) => total + Number(item.hostel_count || 0),
        0
    );

    const chartHeight = isMobile
        ? Math.max(380, categoryData.length * 43 + 65)
        : Math.max(500, categoryData.length * 45 + 70);

    return (
        <div className="category-dashboard">

            <div className="category-header">
                <div>
                    <h1>Category Wise Hostels</h1>
                    <p>
                        Overview of hostel distribution across categories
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
                        <span></span>
                        Live Data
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
                    <h3>Total Categories</h3>
                    <h2>{categoryData.length}</h2>
                    <p>Hostel classifications</p>
                </div>

                <div className="summary-card">
                    <h3>Total Hostels</h3>
                    <h2>{totalHostels.toLocaleString("en-IN")}</h2>
                    <p>Across all categories</p>
                </div>
            </div>

            <div className="category-chart-card">
                <div className="chart-header">
                    <div>
                        <h2>Hostel Distribution</h2>
                        <p>
                            Category-wise comparison of total hostels
                        </p>
                    </div>

                    <span className="category-count">
                        {categoryData.length} Categories
                    </span>
                </div>

                {loading ? (
                    <p className="loading-message">
                        Loading category data...
                    </p>
                ) : error ? (
                    <p className="error-message">{error}</p>
                ) : categoryData.length > 0 ? (
                    <div
                        className="chart-container"
                        style={{ height: `${chartHeight}px` }}
                    >
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart
                                data={categoryData}
                                layout="vertical"
                                margin={{
                                    top: 10,
                                    right: isMobile ? 12 : 45,
                                    left: 0,
                                    bottom: 10
                                }}
                                barCategoryGap={isMobile ? 12 : 16}
                            >
                                <CartesianGrid
                                    stroke="#e2e8f0"
                                    strokeDasharray="3 3"
                                    horizontal={false}
                                />

                                <XAxis
                                    type="number"
                                    domain={[0, "dataMax + 100"]}
                                    tickCount={isMobile ? 4 : 7}
                                    tick={{
                                        fontSize: isMobile ? 10 : 12,
                                        fill: "#64748b"
                                    }}
                                    axisLine={false}
                                    tickLine={false}
                                />

                                <YAxis
                                    type="category"
                                    dataKey="category_name"
                                    width={isMobile ? 105 : 175}
                                    interval={0}
                                    tick={{
                                        fontSize: isMobile ? 10 : 12,
                                        fill: "#475569"
                                    }}
                                    axisLine={false}
                                    tickLine={false}
                                    tickFormatter={(value) =>
                                        isMobile && value.length > 17
                                            ? `${value.slice(0, 16)}...`
                                            : value
                                    }
                                />

                                <Tooltip
                                    formatter={(value) => [
                                        Number(value).toLocaleString("en-IN"),
                                        "Total Hostels"
                                    ]}
                                    labelFormatter={(label) => label}
                                    contentStyle={{
                                        borderRadius: "10px",
                                        border: "1px solid #e2e8f0",
                                        boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                                        fontSize: "12px",
                                        padding: "10px"
                                    }}
                                />

                                <Bar
                                    dataKey="hostel_count"
                                    fill="#2563eb"
                                    barSize={isMobile ? 17 : 25}
                                    radius={[0, 5, 5, 0]}
                                    animationDuration={800}
                                >
                                    {!isMobile && (
                                        <LabelList
                                            dataKey="hostel_count"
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
                    <p className="loading-message">
                        No category data available.
                    </p>
                )}
            </div>
        </div>
    );
}

export default CategoryDashboard;
