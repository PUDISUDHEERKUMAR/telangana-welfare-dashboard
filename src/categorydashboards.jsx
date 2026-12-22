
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

    // GET - Fetch category data from MongoDB
    const fetchCategoryData = async () => {

        const response = await fetch(
            ""https://telangana-welfare-dashboard-1.onrender.com/api/categories""
        );

        if (!response.ok) {
            throw new Error("Unable to fetch category data");
        }

        const result = await response.json();

        console.log("Category Data from MongoDB:", result);

        setCategoryData(result.data || []);
    };

    // Load category data when page opens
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

    // POST - Sync latest category data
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
                throw new Error(result.error || result.message);
            }

            await fetchCategoryData();

            setSyncMessage(
                "Category data synchronized successfully!"
            );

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

    return (

        <div className="category-dashboard">

            {/* Page Header */}

            <div className="category-header">

                <div>
                    <h1>Category Wise Hostels</h1>

                    <p>
                        Overview of hostel distribution across categories
                    </p>
                </div>

                <div style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "15px"
                }}>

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
                <p style={{ color: "green" }}>{syncMessage}</p>
            )}

            {error && (
                <p className="error-message">{error}</p>
            )}

            {/* Summary Cards */}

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

            {/* Chart Section */}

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

                    <div className="chart-container">

                        <ResponsiveContainer width="100%" height="100%">

                            <BarChart
                                data={categoryData}
                                layout="vertical"
                                margin={{
                                    top: 15,
                                    right: 55,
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
                                    domain={[0, "dataMax + 100"]}
                                    tickCount={7}
                                />

                                <YAxis
                                    type="category"
                                    dataKey="category_name"
                                    width={190}
                                    interval={0}
                                />

                                <Tooltip
                                    formatter={(value) => [
                                        Number(value).toLocaleString("en-IN"),
                                        "Total Hostels"
                                    ]}
                                    contentStyle={{
                                        borderRadius: "8px",
                                        border: "1px solid #e2e8f0",
                                        boxShadow: "0 4px 12px rgba(0,0,0,0.08)"
                                    }}
                                />

                                <Bar
                                    dataKey="hostel_count"
                                    fill="#2563eb"
                                    barSize={26}
                                    radius={[0, 5, 5, 0]}
                                >

                                    <LabelList
                                        dataKey="hostel_count"
                                        position="right"
                                        fill="#334155"
                                        fontSize={12}
                                        formatter={(value) =>
                                            Number(value).toLocaleString("en-IN")
                                        }
                                    />

                                </Bar>

                            </BarChart>

                        </ResponsiveContainer>

                    </div>

                ) : (

                    <p>No category data available.</p>

                )}

            </div>

        </div>

    );

}

export default CategoryDashboard;
