
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
require("dotenv").config();

// ==========================================
// IMPORT MODELS
// ==========================================

const Society = require("./models/society");
const Dashboard = require("./models/dashboard");
const Category = require("./models/category");
const Class = require("./models/class");

const app = express();
const PORT = process.env.PORT || 5000;


// ==========================================
// MIDDLEWARE
// ==========================================

app.use(cors());
app.use(express.json());


// ==========================================
// MONGODB CONNECTION
// ==========================================

mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log("MongoDB Connected Successfully");
    })
    .catch((error) => {
        console.log("MongoDB Connection Error:", error.message);
    });


// ==========================================
// HOME ROUTE
// ==========================================

app.get("/", (req, res) => {
    res.send("Telangana Welfare Backend Started");
});


// ==========================================
// 1. OVERALL DASHBOARD API
// ==========================================

// POST - Sync Overall Dashboard

app.post("/api/dashboard/sync", async (req, res) => {
    try {
        const response = await fetch(
            "https://api-welfare.telangana.gov.in/WHMSGateWay/Report/api/reports/GetDashboardWorkProgress?departmentId=All&districtId=0&hostelId=0"
        );

        if (!response.ok) {
            throw new Error(`Telangana API failed: ${response.status}`);
        }

        const result = await response.json();

        if (!Array.isArray(result.data) || !result.data[0]) {
            throw new Error("Invalid dashboard API response");
        }

        const dashboardData = result.data[0];

        const savedDashboard = await Dashboard.findOneAndUpdate(
            { dashboard_key: "overall" },
            {
                $set: {
                    ...dashboardData,
                    dashboard_key: "overall"
                }
            },
            {
                new: true,
                upsert: true,
                runValidators: true
            }
        );

        res.status(200).json({
            message: "Overall dashboard synchronized successfully",
            data: savedDashboard
        });

    } catch (error) {
        console.log("Dashboard Sync Error:", error.message);

        res.status(500).json({
            message: "Error synchronizing dashboard",
            error: error.message
        });
    }
});


// GET - Fetch Overall Dashboard

app.get("/api/dashboard", async (req, res) => {
    try {
        const dashboardData = await Dashboard.findOne({
            dashboard_key: "overall"
        });

        if (!dashboardData) {
            return res.status(404).json({
                message: "Dashboard data not found. Please sync first."
            });
        }

        res.status(200).json({
            message: "Dashboard data fetched successfully",
            data: dashboardData
        });

    } catch (error) {
        res.status(500).json({
            message: "Error fetching dashboard data",
            error: error.message
        });
    }
});


// ==========================================
// 2. SOCIETY DASHBOARD API
// ==========================================

// POST - Create Society

app.post("/api/societies", async (req, res) => {
    try {
        const newSociety = new Society(req.body);
        const savedSociety = await newSociety.save();

        res.status(201).json({
            message: "Society created successfully",
            data: savedSociety
        });

    } catch (error) {
        res.status(400).json({
            message: "Error creating society",
            error: error.message
        });
    }
});


// GET - Fetch All Societies

app.get("/api/societies", async (req, res) => {
    try {
        const societies = await Society.find();

        res.status(200).json({
            message: "Societies fetched successfully",
            totalRecords: societies.length,
            data: societies
        });

    } catch (error) {
        res.status(500).json({
            message: "Error fetching societies",
            error: error.message
        });
    }
});


// POST - Sync Society Data

app.post("/api/societies/sync", async (req, res) => {
    try {
        const response = await fetch(
            "https://api-welfare.telangana.gov.in/WHMSGateWay/Report/api/reports/GetDashboardWorkProgressSociety?departmentId=All&districtId=0&hostelId=0"
        );

        if (!response.ok) {
            throw new Error(`Telangana API failed: ${response.status}`);
        }

        const result = await response.json();

        if (!Array.isArray(result.data)) {
            throw new Error("Invalid society API response");
        }

        const operations = result.data.map((society) => ({
            updateOne: {
                filter: {
                    society_id: society.society_id
                },
                update: {
                    $set: society
                },
                upsert: true
            }
        }));

        const syncResult = await Society.bulkWrite(operations);

        res.status(200).json({
            message: "Society data synchronized successfully",
            totalRecordsReceived: result.data.length,
            inserted: syncResult.upsertedCount,
            modified: syncResult.modifiedCount,
            matched: syncResult.matchedCount
        });

    } catch (error) {
        console.log("Society Sync Error:", error.message);

        res.status(500).json({
            message: "Error synchronizing society data",
            error: error.message
        });
    }
});


// GET - Fetch One Society by MongoDB ID

app.get("/api/societies/:id", async (req, res) => {
    try {
        const society = await Society.findById(req.params.id);

        if (!society) {
            return res.status(404).json({
                message: "Society not found"
            });
        }

        res.status(200).json({
            message: "Society fetched successfully",
            data: society
        });

    } catch (error) {
        res.status(500).json({
            message: "Error fetching society",
            error: error.message
        });
    }
});


// PUT - Update Society

app.put("/api/societies/:id", async (req, res) => {
    try {
        const updatedSociety = await Society.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedSociety) {
            return res.status(404).json({
                message: "Society not found"
            });
        }

        res.status(200).json({
            message: "Society updated successfully",
            data: updatedSociety
        });

    } catch (error) {
        res.status(400).json({
            message: "Error updating society",
            error: error.message
        });
    }
});


// DELETE - Delete Society by Society Code

app.delete("/api/societies/by-code/:societyId", async (req, res) => {
    try {
        const deletedSociety = await Society.findOneAndDelete({
            society_id: req.params.societyId
        });

        if (!deletedSociety) {
            return res.status(404).json({
                message: "Society not found"
            });
        }

        res.status(200).json({
            message: "Society deleted successfully",
            data: deletedSociety
        });

    } catch (error) {
        res.status(500).json({
            message: "Error deleting society",
            error: error.message
        });
    }
});


// DELETE - Delete Society by MongoDB ID

app.delete("/api/societies/:id", async (req, res) => {
    try {
        const deletedSociety = await Society.findByIdAndDelete(
            req.params.id
        );

        if (!deletedSociety) {
            return res.status(404).json({
                message: "Society not found"
            });
        }

        res.status(200).json({
            message: "Society deleted successfully",
            data: deletedSociety
        });

    } catch (error) {
        res.status(500).json({
            message: "Error deleting society",
            error: error.message
        });
    }
});


// ==========================================
// 3. CATEGORY DASHBOARD API
// ==========================================

// POST - Sync Category Data

app.post("/api/categories/sync", async (req, res) => {
    try {
        const response = await fetch(
            "https://api-welfare.telangana.gov.in/WHMSGateWay/Report/api/reports/GetDashboardMainCategorywise?societyId=All&districtId=0"
        );

        if (!response.ok) {
            throw new Error(`Telangana API failed: ${response.status}`);
        }

        const result = await response.json();

        if (!Array.isArray(result.data)) {
            throw new Error("Invalid category API response");
        }

        const operations = result.data.map((category) => ({
            updateOne: {
                filter: {
                    category_id: category.category_id
                },
                update: {
                    $set: category
                },
                upsert: true
            }
        }));

        const syncResult = await Category.bulkWrite(operations);

        res.status(200).json({
            message: "Category data synchronized successfully",
            totalRecordsReceived: result.data.length,
            inserted: syncResult.upsertedCount,
            modified: syncResult.modifiedCount,
            matched: syncResult.matchedCount
        });

    } catch (error) {
        console.log("Category Sync Error:", error.message);

        res.status(500).json({
            message: "Error synchronizing category data",
            error: error.message
        });
    }
});


// GET - Fetch Category Data

app.get("/api/categories", async (req, res) => {
    try {
        const categoryData = await Category.find().sort({
            category_id: 1
        });

        res.status(200).json({
            message: "Category data fetched successfully",
            totalRecords: categoryData.length,
            data: categoryData
        });

    } catch (error) {
        res.status(500).json({
            message: "Error fetching category data",
            error: error.message
        });
    }
});


// ==========================================
// 4. CLASS DASHBOARD API
// ==========================================

// POST - Sync Class Data from Telangana API

app.post("/api/classes/sync", async (req, res) => {
    try {
        const response = await fetch(
            "https://api-welfare.telangana.gov.in/WHMSGateWay/Report/api/reports/GetDashboardMainClasswise?societyId=All&districtId=0"
        );

        if (!response.ok) {
            throw new Error(`Telangana API failed: ${response.status}`);
        }

        const result = await response.json();

        if (!Array.isArray(result.data)) {
            throw new Error("Invalid class API response");
        }

        const operations = result.data.map((classItem) => ({
            updateOne: {
                filter: {
                    class_id: classItem.class_id
                },
                update: {
                    $set: classItem
                },
                upsert: true
            }
        }));

        const syncResult = await Class.bulkWrite(operations);

        res.status(200).json({
            message: "Class data synchronized successfully",
            totalRecordsReceived: result.data.length,
            inserted: syncResult.upsertedCount,
            modified: syncResult.modifiedCount,
            matched: syncResult.matchedCount
        });

    } catch (error) {
        console.log("Class Sync Error:", error.message);

        res.status(500).json({
            message: "Error synchronizing class data",
            error: error.message
        });
    }
});


// GET - Fetch Class Data from MongoDB

app.get("/api/classes", async (req, res) => {
    try {
        const classData = await Class.find().sort({
            class_id: 1
        });

        res.status(200).json({
            message: "Class data fetched successfully",
            totalRecords: classData.length,
            data: classData
        });

    } catch (error) {
        console.log("Class Fetch Error:", error.message);

        res.status(500).json({
            message: "Error fetching class data",
            error: error.message
        });
    }
});


// ==========================================
// 404 - ROUTE NOT FOUND
// ==========================================

app.use((req, res) => {
    res.status(404).json({
        message: "API route not found"
    });
});


// ==========================================
// START SERVER
// ==========================================

app.listen(PORT, () => {
    console.log("Telangana Welfare Backend Started");
    console.log(`Server running on port ${PORT}`);
});
