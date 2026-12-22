
import { useState, useEffect } from "react";

function Dashboard() {

    const [dashboardData, setDashboardData] = useState(null);

    useEffect(() => {

        fetch("https://api-welfare.telangana.gov.in/WHMSGateWay/Report/api/reports/GetDashboardWorkProgress?departmentId=All&districtId=0&hostelId=0")
            .then(response => {
                if (!response.ok) {
                    throw new Error("API request failed");
                }
                return response.json();
            })
            .then(data => {
                console.log("API 1 Response:", data);
                setDashboardData(data.data[0]);
            })
            .catch(error => {
                console.log("API Error:", error);
            });

    }, []);

    return (
        <div className="dashboard">
            <div className="dashboard-header">
                <div>
                 <h2>Welfare Dashboard</h2>
                 <p>Welcome To Welfare Management System</p>

                </div>
                <div className="admin-profile">
                    admin
                </div>
            </div>

            {dashboardData ? (
                <div className="dashboard-cards">

                    <div className="card blue">
                        <h3>Total Hostels</h3>
                        <p>{dashboardData.hostel_total}</p>
                    </div>

                    <div className="card green">
                        <h3>Total Boarders</h3>
                        <p>{dashboardData.boarder_total}</p>
                    </div>

                    <div className="card orange">
                        <h3>Total Employees</h3>
                        <p>{dashboardData.employee_total}</p>
                    </div>

                    <div className="card purple">
                        <h3>Today's Logins</h3>
                        <p>{dashboardData.today_logins}</p>
                    </div>

                </div>
            ) : (
                <p>Loading dashboard data...</p>
            )}                                                                                                   

        </div>


    );
}

export default Dashboard;
