// =========================================
// ADMIN DASHBOARD JAVASCRIPT
// Yogi Ram Surath Kumar Educational Academy
// =========================================


// =========================================
// BACKEND URL
// =========================================
console.log("ADMIN DASHBOARD JS LOADED");
const API_URL = "http://localhost:5000";


// =========================================
// PAGE LOAD
// =========================================

document.addEventListener("DOMContentLoaded", () => {

    checkAdminLogin();

    showAdminName();

    showCurrentDate();

    setupSidebar();

    setupLogout();

    loadDashboardData();

});


// =========================================
// CHECK ADMIN LOGIN
// =========================================

function checkAdminLogin() {

    const adminData = localStorage.getItem("admin");

    if (!adminData) {

        // Admin login செய்யவில்லை என்றால்
        // login page-க்கு redirect

        window.location.href = "admin-login.html";

        return;
    }
}


// =========================================
// SHOW ADMIN NAME
// =========================================

function showAdminName() {

    const adminNameElement = document.getElementById("adminName");

    if (!adminNameElement) {
        return;
    }

    const adminData = localStorage.getItem("admin");

    if (!adminData) {
        adminNameElement.textContent = "Admin";
        return;
    }

    try {

        const admin = JSON.parse(adminData);

        adminNameElement.textContent =
            admin.full_name ||
            admin.name ||
            admin.email ||
            "Admin";

    } catch (error) {

        console.error("Admin data error:", error);

        adminNameElement.textContent = "Admin";
    }
}


// =========================================
// SHOW CURRENT DATE
// =========================================

function showCurrentDate() {

    const dateElement = document.getElementById("currentDate");

    if (!dateElement) {
        return;
    }

    const today = new Date();

    const options = {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    };

    dateElement.textContent =
        today.toLocaleDateString("en-IN", options);
}


// =========================================
// SIDEBAR MENU
// =========================================

function setupSidebar() {

    const menuBtn = document.getElementById("menuBtn");

    const sidebar = document.getElementById("sidebar");

    if (!menuBtn || !sidebar) {
        return;
    }

    menuBtn.addEventListener("click", () => {

        sidebar.classList.toggle("show");

    });

}


// =========================================
// LOGOUT
// =========================================

function setupLogout() {

    const logoutBtn = document.getElementById("logoutBtn");

    if (!logoutBtn) {
        return;
    }

    logoutBtn.addEventListener("click", () => {

        const confirmLogout = confirm(
            "Are you sure you want to logout?"
        );

        if (!confirmLogout) {
            return;
        }

        // Local storage-ல் இருக்கும்
        // admin login data remove

        localStorage.removeItem("admin");

        // Login page
        window.location.href = "admin-login.html";

    });

}


// =========================================
// LOAD DASHBOARD DATA
// =========================================

async function loadDashboardData() {

    try {

        const response = await fetch(
            `${API_URL}/api/admin/dashboard`
        );

        if (!response.ok) {

            throw new Error(
                `Server error: ${response.status}`
            );

        }

        const data = await response.json();

        console.log("Dashboard Data:", data);

        updateDashboard(data);

    } catch (error) {

        console.error(
            "Dashboard data loading failed:",
            error
        );

        // Backend API இன்னும் create செய்யவில்லை என்றால்
        // dashboard 0 values-உடன் இருக்கும்.

        updateDashboard({
            totalStudents: 0,
            totalStaff: 0,
            totalClasses: 0,
            pendingRequests: 0,
            attendance: {
                percentage: 0,
                present: 0,
                absent: 0
            }
        });

    }

}


// =========================================
// UPDATE DASHBOARD
// =========================================

function updateDashboard(data) {

    // -----------------------------------------
    // TOTAL STUDENTS
    // -----------------------------------------

    const studentCount =
        document.getElementById("studentCount");

    if (studentCount) {

        studentCount.textContent =
            data.totalStudents ?? 0;

    }


    // -----------------------------------------
    // TOTAL STAFF
    // -----------------------------------------

    const staffCount =
        document.getElementById("staffCount");

    if (staffCount) {

        staffCount.textContent =
            data.totalStaff ?? 0;

    }


    // -----------------------------------------
    // TOTAL CLASSES
    // -----------------------------------------

    const classCount =
        document.getElementById("classCount");

    if (classCount) {

        classCount.textContent =
            data.totalClasses ?? 0;

    }


    // -----------------------------------------
    // PENDING REQUESTS
    // -----------------------------------------

    const pendingCount =
        document.getElementById("pendingCount");

    if (pendingCount) {

        pendingCount.textContent =
            data.pendingRequests ?? 0;

    }


    // -----------------------------------------
    // ATTENDANCE
    // -----------------------------------------

    if (data.attendance) {

        const attendancePercentage =
            document.getElementById(
                "attendancePercentage"
            );

        const presentCount =
            document.getElementById(
                "presentCount"
            );

        const absentCount =
            document.getElementById(
                "absentCount"
            );


        if (attendancePercentage) {

            attendancePercentage.textContent =
                `${data.attendance.percentage ?? 0}%`;

        }


        if (presentCount) {

            presentCount.textContent =
                data.attendance.present ?? 0;

        }


        if (absentCount) {

            absentCount.textContent =
                data.attendance.absent ?? 0;

        }

    }


    // -----------------------------------------
    // RECENT STUDENTS
    // -----------------------------------------

    if (Array.isArray(data.recentStudents)) {

        displayRecentStudents(
            data.recentStudents
        );

    }


    // -----------------------------------------
    // RECENT STAFF
    // -----------------------------------------

    if (Array.isArray(data.recentStaff)) {

        displayRecentStaff(
            data.recentStaff
        );

    }


    // -----------------------------------------
    // NOTICES
    // -----------------------------------------

    if (Array.isArray(data.notices)) {

        displayNotices(
            data.notices
        );

    }

}


// =========================================
// DISPLAY RECENT STUDENTS
// =========================================

function displayRecentStudents(students) {

    const container =
        document.getElementById("recentStudents");

    if (!container) {
        return;
    }


    if (students.length === 0) {

        container.innerHTML = `
            <tr>
                <td colspan="4" class="text-center">
                    No student data available
                </td>
            </tr>
        `;

        return;
    }


    container.innerHTML = students.map(student => {

        const status =
            student.status || "active";

        return `
            <tr>

                <td>
                    ${escapeHTML(
                        student.full_name || "Unknown"
                    )}
                </td>

                <td>
                    ${escapeHTML(
                        student.class_name || "-"
                    )}
                </td>

                <td>
                    ${escapeHTML(
                        student.parent_phone ||
                        student.phone ||
                        "-"
                    )}
                </td>

                <td>

                    <span class="badge ${
                        status === "active"
                            ? "text-bg-success"
                            : "text-bg-secondary"
                    }">

                        ${escapeHTML(status)}

                    </span>

                </td>

            </tr>
        `;

    }).join("");

}


// =========================================
// DISPLAY RECENT STAFF
// =========================================

function displayRecentStaff(staffList) {

    const container =
        document.getElementById("recentStaff");

    if (!container) {
        return;
    }


    if (staffList.length === 0) {

        container.innerHTML = `
            <div class="empty-state">

                <i class="fa-solid fa-users"></i>

                <p>
                    No staff data available
                </p>

            </div>
        `;

        return;
    }


    container.innerHTML = staffList.map(staff => {

        return `
            <div class="notice-item">

                <div class="notice-icon">

                    <i class="fa-solid fa-user-tie"></i>

                </div>

                <div>

                    <h6>
                        ${escapeHTML(
                            staff.full_name || "Unknown"
                        )}
                    </h6>

                    <small>
                        ${escapeHTML(
                            staff.subject || "Staff"
                        )}
                    </small>

                </div>

            </div>
        `;

    }).join("");

}


// =========================================
// DISPLAY NOTICES
// =========================================

function displayNotices(notices) {

    const container =
        document.getElementById("noticeList");

    if (!container) {
        return;
    }


    if (notices.length === 0) {

        container.innerHTML = `
            <div class="notice-item">

                <div class="notice-icon">

                    <i class="fa-solid fa-bullhorn"></i>

                </div>

                <div>

                    <h6>
                        No notices yet
                    </h6>

                    <small>
                        Create your first academy notice.
                    </small>

                </div>

            </div>
        `;

        return;
    }


    container.innerHTML = notices.map(notice => {

        return `
            <div class="notice-item">

                <div class="notice-icon">

                    <i class="fa-solid fa-bullhorn"></i>

                </div>

                <div>

                    <h6>
                        ${escapeHTML(
                            notice.title || "Notice"
                        )}
                    </h6>

                    <small>
                        ${escapeHTML(
                            notice.description ||
                            notice.message ||
                            ""
                        )}
                    </small>

                </div>

            </div>
        `;

    }).join("");

}


// =========================================
// SECURITY
// PREVENT HTML INJECTION
// =========================================

function escapeHTML(value) {

    if (value === null || value === undefined) {
        return "";
    }

    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

// Automatically refresh dashboard every 5 seconds
setInterval(() => {
    loadDashboardData();
}, 5000);