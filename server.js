// =========================================
// IMPORTS
// =========================================

const express = require("express");
const cors = require("cors");
const path = require("path");
require("dotenv").config();

const db = require("./db");


// =========================================
// CREATE APP
// =========================================

const app = express();


// =========================================
// MIDDLEWARE
// =========================================

app.use(cors());
app.use(express.json());


// =========================================
// HOME TEST
// =========================================

app.get("/", (req, res) => {
    res.send("Yogi Academy Backend is Running");
});


// =========================================
// DATABASE TEST
// =========================================

app.get("/test-db", async (req, res) => {

    try {

        const [result] = await db.query(
            "SELECT 1 AS test"
        );

        res.json({
            success: true,
            message: "MySQL Connected Successfully",
            data: result
        });

    } catch (error) {

        console.error("Database Error:", error);

        res.status(500).json({
            success: false,
            message: "Database Connection Failed",
            error: error.message
        });

    }

});


// =========================================
// ADMIN LOGIN
// =========================================

app.post("/api/admin/login", async (req, res) => {

    try {

        const {
            email,
            password
        } = req.body;

        if (!email || !password) {

            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            });

        }

        const [rows] = await db.query(

            `SELECT *
             FROM admins
             WHERE email = ?
             AND password = ?
             AND status = 'active'`,

            [email, password]

        );

        if (rows.length === 0) {

            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });

        }

        res.json({

            success: true,

            message: "Admin Login Successful",

            admin: {

                admin_id: rows[0].admin_id,

                full_name: rows[0].full_name,

                email: rows[0].email

            }

        });

    } catch (error) {

        console.error("Login Error:", error);

        res.status(500).json({

            success: false,

            message: "Server error",

            error: error.message

        });

    }

});


// =========================================
// ADMIN DASHBOARD API
// =========================================

app.get("/api/admin/dashboard", async (req, res) => {

    try {

        const [studentRows] = await db.query(
            "SELECT COUNT(*) AS total FROM students"
        );

        const [staffRows] = await db.query(
            "SELECT COUNT(*) AS total FROM staff"
        );

        const [classRows] = await db.query(
            "SELECT COUNT(*) AS total FROM classes"
        );

        res.json({

            totalStudents:
                studentRows[0].total,

            totalStaff:
                staffRows[0].total,

            totalClasses:
                classRows[0].total,

            pendingRequests: 0,

            attendance: {
                percentage: 0,
                present: 0,
                absent: 0
            },

            recentStudents: [],
            recentStaff: [],
            notices: []

        });

    } catch (error) {

        console.error(
            "Dashboard API Error:",
            error
        );

        res.status(500).json({

            success: false,

            message:
                "Failed to load dashboard data",

            error:
                error.message

        });

    }

});


// =========================================
// GET ALL STUDENTS
// =========================================

app.get("/api/students", async (req, res) => {

    try {

        const [rows] = await db.query(

            `SELECT
                student_id,
                admission_no,
                full_name,
                email,
                phone,
                father_name,
                mother_name,
                father_phone,
                mother_phone,
                class_name,
                section,
                address,
                status,
                created_at
             FROM students
             ORDER BY student_id DESC`

        );

        res.json(rows);

    } catch (error) {

        console.error(
            "Get Students Error:",
            error
        );

        res.status(500).json({

            success: false,

            message:
                "Failed to load students",

            error:
                error.message

        });

    }

});


// =========================================
// ADD NEW STUDENT
// =========================================

app.post("/api/students", async (req, res) => {

    try {

        const {

            admission_no,
            full_name,
            email,
            password,
            phone,

            father_name,
            mother_name,
            father_phone,
            mother_phone,

            class_name,
            section,
            address,
            status

        } = req.body;


        // =====================================
        // VALIDATION
        // =====================================

        if (
            !admission_no ||
            !full_name ||
            !email ||
            !password
        ) {

            return res.status(400).json({

                success: false,

                message:
                    "Admission number, name, email and password are required."

            });

        }


        // =====================================
        // INSERT STUDENT
        // =====================================

        const [result] = await db.query(

            `INSERT INTO students
            (
                admission_no,
                full_name,
                email,
                password,
                phone,
                father_name,
                mother_name,
                father_phone,
                mother_phone,
                class_name,
                section,
                address,
                status
            )
            VALUES
            (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,

            [

                admission_no,

                full_name,

                email,

                password,

                phone || null,

                father_name || null,

                mother_name || null,

                father_phone || null,

                mother_phone || null,

                class_name || null,

                section || null,

                address || null,

                status || "active"

            ]

        );


        // =====================================
        // SUCCESS
        // =====================================

        res.status(201).json({

            success: true,

            message:
                "Student added successfully",

            student_id:
                result.insertId

        });

    } catch (error) {

        console.error(
            "Add Student Error:",
            error
        );


        if (error.code === "ER_DUP_ENTRY") {

            return res.status(409).json({

                success: false,

                message:
                    "Admission number or email already exists."

            });

        }


        res.status(500).json({

            success: false,

            message:
                "Failed to add student.",

            error:
                error.message

        });

    }

});


// =========================================
// UPDATE STUDENT
// =========================================

app.put("/api/students/:id", async (req, res) => {

    try {

        const studentId = req.params.id;

        const {

            admission_no,
            full_name,
            email,
            password,
            phone,

            father_name,
            mother_name,
            father_phone,
            mother_phone,

            class_name,
            section,
            address,
            status

        } = req.body;


        // =====================================
        // VALIDATION
        // =====================================

        if (
            !admission_no ||
            !full_name ||
            !email
        ) {

            return res.status(400).json({

                success: false,

                message:
                    "Admission number, name and email are required."

            });

        }


        // =====================================
        // UPDATE WITHOUT PASSWORD
        // =====================================

        if (!password) {

            await db.query(

                `UPDATE students
                 SET
                    admission_no = ?,
                    full_name = ?,
                    email = ?,
                    phone = ?,
                    father_name = ?,
                    mother_name = ?,
                    father_phone = ?,
                    mother_phone = ?,
                    class_name = ?,
                    section = ?,
                    address = ?,
                    status = ?
                 WHERE student_id = ?`,

                [

                    admission_no,

                    full_name,

                    email,

                    phone || null,

                    father_name || null,

                    mother_name || null,

                    father_phone || null,

                    mother_phone || null,

                    class_name || null,

                    section || null,

                    address || null,

                    status || "active",

                    studentId

                ]

            );

        }


        // =====================================
        // UPDATE WITH PASSWORD
        // =====================================

        else {

            await db.query(

                `UPDATE students
                 SET
                    admission_no = ?,
                    full_name = ?,
                    email = ?,
                    password = ?,
                    phone = ?,
                    father_name = ?,
                    mother_name = ?,
                    father_phone = ?,
                    mother_phone = ?,
                    class_name = ?,
                    section = ?,
                    address = ?,
                    status = ?
                 WHERE student_id = ?`,

                [

                    admission_no,

                    full_name,

                    email,

                    password,

                    phone || null,

                    father_name || null,

                    mother_name || null,

                    father_phone || null,

                    mother_phone || null,

                    class_name || null,

                    section || null,

                    address || null,

                    status || "active",

                    studentId

                ]

            );

        }


        // =====================================
        // SUCCESS RESPONSE
        // =====================================

        res.json({

            success: true,

            message:
                "Student updated successfully"

        });

    } catch (error) {

        console.error(
            "Update Student Error:",
            error
        );


        if (error.code === "ER_DUP_ENTRY") {

            return res.status(409).json({

                success: false,

                message:
                    "Admission number or email already exists."

            });

        }


        res.status(500).json({

            success: false,

            message:
                "Failed to update student",

            error:
                error.message

        });

    }

});


// =========================================
// DELETE STUDENT
// =========================================

app.delete("/api/students/:id", async (req, res) => {

    try {

        const studentId = req.params.id;


        const [result] = await db.query(

            `DELETE FROM students
             WHERE student_id = ?`,

            [studentId]

        );


        if (result.affectedRows === 0) {

            return res.status(404).json({

                success: false,

                message:
                    "Student not found"

            });

        }


        res.json({

            success: true,

            message:
                "Student deleted successfully"

        });

    } catch (error) {

        console.error(
            "Delete Student Error:",
            error
        );

        res.status(500).json({

            success: false,

            message:
                "Failed to delete student",

            error:
                error.message

        });

    }

});


// ===============================
// GET ALL STAFF
// ===============================
app.get("/api/staff", async (req, res) => {
    try {
        const [results] = await db.query(
            "SELECT * FROM staff ORDER BY staff_id DESC"
        );
        res.json(results);
    } catch (err) {
        console.error("Get staff error:", err);
        res.status(500).json({ message: "Failed to fetch staff" });
    }
});

// ===============================
// GET STAFF BY ID
// ===============================
app.get("/api/staff/:id", async (req, res) => {
    try {
        const [results] = await db.query(
            "SELECT * FROM staff WHERE staff_id = ?",
            [req.params.id]
        );

        if (results.length === 0) {
            return res.status(404).json({ message: "Staff not found" });
        }

        res.json(results[0]);
    } catch (err) {
        console.error("Get staff by ID error:", err);
        res.status(500).json({ message: "Failed to fetch staff" });
    }
});

// ===============================
// ADD STAFF
// ===============================
app.post("/api/staff", async (req, res) => {
  const {
    staff_code,
    full_name,
    email,
    password,
    phone,
    qualification,
    designation,
    department,
    subject,
    class_name,
    section,
    status
  } = req.body;

  if (!staff_code || !full_name || !email || !password) {
    return res.status(400).json({
      message: "Staff code, name, email and password are required"
    });
  }

  const sql = `
    INSERT INTO staff
    (
      staff_code, full_name, email, password, phone,
      qualification, designation, department, subject,
      class_name, section, status
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  const values = [
    staff_code,
    full_name,
    email,
    password,
    phone || null,
    qualification || null,
    designation || null,
    department || null,
    subject || null,
    class_name || null,
    section || null,
    status || "active"
  ];

    try {
        const [result] = await db.query(sql, values);
    res.status(201).json({
      message: "Staff added successfully",
      staff_id: result.insertId
    });
    } catch (err) {
        console.error("Add staff error:", err);

        if (err.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                message: "Staff code or email already exists"
            });
        }

        res.status(500).json({ message: "Failed to add staff" });
    }
});

// ===============================
// UPDATE STAFF
// ===============================
app.put("/api/staff/:id", async (req, res) => {
  const {
    staff_code,
    full_name,
    email,
    password,
    phone,
    qualification,
    designation,
    department,
    subject,
    class_name,
    section,
    status
  } = req.body;

  if (!staff_code || !full_name || !email) {
    return res.status(400).json({
      message: "Staff code, name and email are required"
    });
  }

  let sql = `
    UPDATE staff SET
      staff_code = ?,
      full_name = ?,
      email = ?,
      phone = ?,
      qualification = ?,
      designation = ?,
      department = ?,
      subject = ?,
      class_name = ?,
      section = ?,
      status = ?
  `;

  const values = [
    staff_code,
    full_name,
    email,
    phone || null,
    qualification || null,
    designation || null,
    department || null,
    subject || null,
    class_name || null,
    section || null,
    status || "active"
  ];

  // Password entered means update it; blank means keep existing password.
  if (password && password.trim() !== "") {
    sql += ", password = ?";
    values.push(password);
  }

  sql += " WHERE staff_id = ?";
  values.push(req.params.id);

    try {
        const [result] = await db.query(sql, values);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Staff not found" });
    }

    res.json({ message: "Staff updated successfully" });
    } catch (err) {
        console.error("Update staff error:", err);

        if (err.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                message: "Staff code or email already exists"
            });
        }

        res.status(500).json({ message: "Failed to update staff" });
    }
});

// ===============================
// DELETE STAFF
// ===============================
app.delete("/api/staff/:id", async (req, res) => {
    try {
        const [result] = await db.query(
            "DELETE FROM staff WHERE staff_id = ?",
            [req.params.id]
        );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Staff not found" });
    }

    res.json({ message: "Staff deleted successfully" });
    } catch (err) {
        console.error("Delete staff error:", err);
        res.status(500).json({ message: "Failed to delete staff" });
    }
});


// =========================================
// START SERVER
// =========================================

const PORT =
    process.env.PORT || 5000;

    
app.get("/api/staff", (req, res) => {
  const sql = "SELECT * FROM staff ORDER BY staff_id DESC";

  db.query(sql, (err, results) => {
    if (err) {
      console.error("Staff API error:", err);
      return res.status(500).json({
        message: "Database error",
        error: err.message
      });
    }

    res.status(200).json(results);
  });
});


app.listen(PORT, () => {

    console.log(
        `Server running on http://localhost:${PORT}`
    );

});