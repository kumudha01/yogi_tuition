// =========================================
// STUDENT MANAGEMENT JAVASCRIPT
// YOGI RAM SURATH KUMAR EDUCATIONAL ACADEMY
// =========================================

const API_URL = "http://localhost:5000";

let students = [];


// =========================================
// PAGE LOAD
// =========================================

document.addEventListener("DOMContentLoaded", () => {

    checkAdminLogin();
    showAdminName();
    setupSidebar();
    setupModal();
    setupStudentForm();
    setupSearch();
    setupFilters();
    setupRefresh();
    setupLogout();

    loadStudents();

});


// =========================================
// CHECK ADMIN LOGIN
// =========================================

function checkAdminLogin() {

    const admin = localStorage.getItem("admin");

    if (!admin) {
        window.location.href = "admin-login.html";
    }

}


// =========================================
// SHOW ADMIN NAME
// =========================================

function showAdminName() {

    const adminNameElement = document.getElementById("adminName");

    if (!adminNameElement) return;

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

        adminNameElement.textContent = "Admin";

    }

}


// =========================================
// SIDEBAR
// =========================================

function setupSidebar() {

    const menuBtn = document.getElementById("menuBtn");
    const sidebar = document.getElementById("sidebar");

    if (!menuBtn || !sidebar) return;

    menuBtn.addEventListener("click", () => {
        sidebar.classList.toggle("show");
    });

}


// =========================================
// LOAD STUDENTS
// =========================================

async function loadStudents() {

    const tableBody =
        document.getElementById("studentTableBody");

    if (!tableBody) return;

    tableBody.innerHTML = `
        <tr>
            <td colspan="9" class="loading">
                <i class="fa-solid fa-spinner fa-spin"></i>
                Loading students...
            </td>
        </tr>
    `;

    try {

        const response =
            await fetch(`${API_URL}/api/students`);

        if (!response.ok) {
            throw new Error("Failed to fetch students");
        }

        const data = await response.json();

        if (Array.isArray(data)) {
            students = data;
        } else {
            students = data.students || [];
        }

        displayStudents(students);

    } catch (error) {

        console.error("Load Students Error:", error);

        tableBody.innerHTML = `
            <tr>
                <td colspan="9" class="empty-state">
                    <i class="fa-solid fa-circle-exclamation"></i>
                    <h3>Unable to load students</h3>
                    <p>
                        Make sure the backend server is running
                        and the Students API is available.
                    </p>
                </td>
            </tr>
        `;

        updateStudentTotal(0);

    }

}


// =========================================
// DISPLAY STUDENTS
// =========================================

function displayStudents(studentList) {

    const tableBody =
        document.getElementById("studentTableBody");

    if (!tableBody) return;

    if (!studentList || studentList.length === 0) {

        tableBody.innerHTML = `
            <tr>
                <td colspan="9" class="empty-state">
                    <i class="fa-solid fa-user-graduate"></i>
                    <h3>No Students Found</h3>
                    <p>
                        Add a student to see the student list here.
                    </p>
                </td>
            </tr>
        `;

        updateStudentTotal(0);
        return;
    }


    tableBody.innerHTML = studentList.map((student, index) => {

        const status = student.status || "active";

        const statusClass =
            status === "active"
                ? "status-active"
                : "status-inactive";


        return `
            <tr>

                <td>${index + 1}</td>

                <td>
                    <strong>
                        ${escapeHTML(student.admission_no || "-")}
                    </strong>
                </td>

                <td>
                    ${escapeHTML(student.full_name || "-")}
                </td>

                <td>
                    ${escapeHTML(student.email || "-")}
                </td>

                <td>
                    ${escapeHTML(student.phone || "-")}
                </td>

                <td>
                    ${escapeHTML(student.class_name || "-")}
                </td>

                <td>
                    ${escapeHTML(student.section || "-")}
                </td>

                <td>
                    <span class="status-badge ${statusClass}">
                        ${capitalize(status)}
                    </span>
                </td>

                <td>

                    <div class="action-buttons">

                        <button
                            class="view-btn"
                            title="View"
                            onclick="viewStudent(${student.student_id})"
                        >
                            <i class="fa-solid fa-eye"></i>
                        </button>

                        <button
                            class="edit-btn"
                            title="Edit"
                            onclick="editStudent(${student.student_id})"
                        >
                            <i class="fa-solid fa-pen"></i>
                        </button>

                        <button
                            class="delete-btn"
                            title="Delete"
                            onclick="deleteStudent(${student.student_id})"
                        >
                            <i class="fa-solid fa-trash"></i>
                        </button>

                    </div>

                </td>

            </tr>
        `;

    }).join("");

    updateStudentTotal(studentList.length);

}


// =========================================
// UPDATE TOTAL
// =========================================

function updateStudentTotal(count) {

    const totalElement =
        document.getElementById("studentTotal");

    if (totalElement) {
        totalElement.textContent =
            `Total Students: ${count}`;
    }

}


// =========================================
// SEARCH
// =========================================

function setupSearch() {

    const searchInput =
        document.getElementById("searchStudent");

    if (!searchInput) return;

    searchInput.addEventListener(
        "input",
        applyFilters
    );

}


// =========================================
// FILTERS
// =========================================

function setupFilters() {

    const classFilter =
        document.getElementById("classFilter");

    const statusFilter =
        document.getElementById("statusFilter");


    if (classFilter) {
        classFilter.addEventListener(
            "change",
            applyFilters
        );
    }

    if (statusFilter) {
        statusFilter.addEventListener(
            "change",
            applyFilters
        );
    }

}


// =========================================
// APPLY FILTERS
// =========================================

function applyFilters() {

    const searchInput =
        document.getElementById("searchStudent");

    const classFilter =
        document.getElementById("classFilter");

    const statusFilter =
        document.getElementById("statusFilter");


    const search =
        searchInput?.value.trim().toLowerCase() || "";

    const selectedClass =
        classFilter?.value || "";

    const selectedStatus =
        statusFilter?.value || "";


    const filteredStudents =
        students.filter(student => {

            const name =
                (student.full_name || "").toLowerCase();

            const admissionNo =
                (student.admission_no || "").toLowerCase();

            const email =
                (student.email || "").toLowerCase();


            const matchesSearch =
                name.includes(search) ||
                admissionNo.includes(search) ||
                email.includes(search);


            const matchesClass =
                !selectedClass ||
                String(student.class_name) ===
                String(selectedClass);


            const matchesStatus =
                !selectedStatus ||
                student.status === selectedStatus;


            return (
                matchesSearch &&
                matchesClass &&
                matchesStatus
            );

        });


    displayStudents(filteredStudents);

}


// =========================================
// REFRESH
// =========================================

function setupRefresh() {

    const refreshBtn =
        document.getElementById("refreshBtn");

    if (!refreshBtn) return;

    refreshBtn.addEventListener(
        "click",
        loadStudents
    );

}


// =========================================
// STUDENT MODAL
// =========================================

function setupModal() {

    const modal =
        document.getElementById("studentModal");

    const addBtn =
        document.getElementById("addStudentBtn");

    const closeBtn =
        document.getElementById("closeModal");

    const cancelBtn =
        document.getElementById("cancelBtn");


    if (addBtn) {

        addBtn.addEventListener(
            "click",
            openAddStudentModal
        );

    }


    if (closeBtn) {

        closeBtn.addEventListener(
            "click",
            closeStudentModal
        );

    }


    if (cancelBtn) {

        cancelBtn.addEventListener(
            "click",
            closeStudentModal
        );

    }


    if (modal) {

        modal.addEventListener("click", event => {

            if (event.target === modal) {
                closeStudentModal();
            }

        });

    }

}


// =========================================
// OPEN ADD STUDENT
// =========================================

function openAddStudentModal() {

    const modal =
        document.getElementById("studentModal");

    const form =
        document.getElementById("studentForm");

    const modalTitle =
        document.getElementById("modalTitle");

    if (form) {
        form.reset();
    }

    document.getElementById("studentId").value = "";

    if (modalTitle) {
        modalTitle.textContent = "Add Student";
    }

    const password =
        document.getElementById("password");

    if (password) {
        password.required = true;
    }

    if (modal) {
        modal.classList.add("show");
    }

}


// =========================================
// CLOSE STUDENT MODAL
// =========================================

function closeStudentModal() {

    const modal =
        document.getElementById("studentModal");

    if (modal) {
        modal.classList.remove("show");
    }

}


// =========================================
// FORM SUBMIT
// =========================================

function setupStudentForm() {

    const form =
        document.getElementById("studentForm");

    if (!form) return;

    form.addEventListener(
        "submit",
        saveStudent
    );

}


// =========================================
// SAVE / ADD / UPDATE STUDENT
// =========================================

async function saveStudent(event) {

    event.preventDefault();


    const studentId =
        document.getElementById("studentId").value;


    const studentData = {

        admission_no:
            document.getElementById("admissionNo").value.trim(),

        full_name:
            document.getElementById("fullName").value.trim(),

        email:
            document.getElementById("email").value.trim(),

        password:
            document.getElementById("password").value,

        phone:
            document.getElementById("phone").value.trim(),

        father_name:
            document.getElementById("fatherName").value.trim(),

        mother_name:
            document.getElementById("motherName").value.trim(),

        father_phone:
            document.getElementById("fatherPhone").value.trim(),

        mother_phone:
            document.getElementById("motherPhone").value.trim(),

        class_name:
            document.getElementById("className").value,

        section:
            document.getElementById("section").value.trim(),

        address:
            document.getElementById("address").value.trim(),

        status:
            document.getElementById("status").value

    };


    // -------------------------------
    // VALIDATION
    // -------------------------------

    if (!studentData.admission_no) {
        alert("Please enter admission number.");
        return;
    }

    if (!studentData.full_name) {
        alert("Please enter student name.");
        return;
    }

    if (!studentData.email) {
        alert("Please enter student email.");
        return;
    }


    // Password required only for ADD
    if (!studentId && !studentData.password) {

        alert("Please enter password.");
        return;

    }


    try {

        let url;
        let method;


        // -------------------------------
        // ADD
        // -------------------------------

        if (!studentId) {

            url = `${API_URL}/api/students`;
            method = "POST";

        }


        // -------------------------------
        // UPDATE
        // -------------------------------

        else {

            url = `${API_URL}/api/students/${studentId}`;
            method = "PUT";

            // Edit செய்யும்போது password empty
            // என்றால் existing password change ஆகாது
            if (!studentData.password) {
                delete studentData.password;
            }

        }


        const response =
            await fetch(url, {

                method: method,

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(studentData)

            });


        const data =
            await response.json();


        if (!response.ok) {

            throw new Error(
                data.message ||
                "Failed to save student"
            );

        }


        alert(
            studentId
                ? "Student updated successfully!"
                : "Student added successfully!"
        );


        closeStudentModal();


        document
            .getElementById("studentForm")
            .reset();


        document
            .getElementById("studentId")
            .value = "";


        await loadStudents();


    } catch (error) {

        console.error(
            "Save Student Error:",
            error
        );

        alert(
            error.message ||
            "Failed to save student."
        );

    }

}


// =========================================
// EDIT STUDENT
// =========================================

function editStudent(id) {

    const student = students.find(
        s => Number(s.student_id) === Number(id)
    );

    if (!student) {
        alert("Student not found.");
        return;
    }

    // Student ID
    document.getElementById("studentId").value =
        student.student_id || "";

    // Basic details
    document.getElementById("admissionNo").value =
        student.admission_no || "";

    document.getElementById("fullName").value =
        student.full_name || "";

    document.getElementById("email").value =
        student.email || "";

    document.getElementById("password").value = "";

    document.getElementById("phone").value =
        student.phone || "";

    // Parent details
    document.getElementById("fatherName").value =
        student.father_name || "";

    document.getElementById("motherName").value =
        student.mother_name || "";

    document.getElementById("fatherPhone").value =
        student.father_phone || "";

    document.getElementById("motherPhone").value =
        student.mother_phone || "";

    // Class
    document.getElementById("className").value =
        student.class_name || "";

    // Section
    document.getElementById("section").value =
        student.section || "";

    // Address
    document.getElementById("address").value =
        student.address || "";

    // Status
    document.getElementById("status").value =
        student.status || "active";

    // Change modal title
    const modalTitle =
        document.getElementById("modalTitle");

    if (modalTitle) {
        modalTitle.textContent = "Edit Student";
    }

    // Password not required during edit
    const password =
        document.getElementById("password");

    if (password) {
        password.required = false;
        password.placeholder = "Leave blank to keep existing password";
    }

    // Open edit modal
    const modal =
        document.getElementById("studentModal");

    if (modal) {
        modal.classList.add("show");
    }
}

// =========================================
// VIEW STUDENT CARD
// =========================================

function viewStudent(id) {

    const student = students.find(
        s => Number(s.student_id) === Number(id)
    );

    if (!student) {
        alert("Student not found.");
        return;
    }

    const modal = document.getElementById("viewStudentModal");

    if (!modal) {
        alert("View student modal is missing in HTML.");
        return;
    }

    // Student Avatar
    const avatar = document.getElementById("viewAvatar");

    if (avatar) {
        avatar.textContent = student.full_name
            ? student.full_name.charAt(0).toUpperCase()
            : "S";
    }

    // Student Name
    document.getElementById("viewName").textContent =
        student.full_name || "-";

    // Admission Number
    document.getElementById("viewAdmission").textContent =
        "Admission No: " + (student.admission_no || "-");

    // Email
    document.getElementById("viewEmail").textContent =
        student.email || "-";

    // Phone
    document.getElementById("viewPhone").textContent =
        student.phone || "-";

    // Father Name
document.getElementById("viewFatherName").textContent =
    student.father_name || "-";

// Mother Name
document.getElementById("viewMotherName").textContent =
    student.mother_name || "-";

// Father Phone
document.getElementById("viewFatherPhone").textContent =
    student.father_phone || "-";

// Mother Phone
document.getElementById("viewMotherPhone").textContent =
    student.mother_phone || "-";

    // Class
    document.getElementById("viewClass").textContent =
        student.class_name || "-";

    // Section
    document.getElementById("viewSection").textContent =
        student.section || "-";

    // Status
    document.getElementById("viewStatus").textContent =
        capitalize(student.status || "active");

    // Address
    document.getElementById("viewAddress").textContent =
        student.address || "-";

    // OPEN VIEW CARD
    modal.classList.add("show");
}


// =========================================
// CLOSE VIEW STUDENT CARD
// =========================================

function closeViewStudent() {

    const modal = document.getElementById("viewStudentModal");

    if (modal) {
        modal.classList.remove("show");
    }
}


// =========================================
// CLOSE VIEW CARD WHEN CLICKING OUTSIDE
// =========================================

document.addEventListener("DOMContentLoaded", () => {

    const modal = document.getElementById("viewStudentModal");

    if (modal) {

        modal.addEventListener("click", function(event) {

            // Outside student card click
            if (event.target === modal) {
                closeViewStudent();
            }

        });

    }

});

// =========================================
// DELETE STUDENT
// =========================================

async function deleteStudent(id) {

    const student =
        students.find(
            s => Number(s.student_id) === Number(id)
        );


    if (!student) {

        alert("Student not found.");
        return;

    }


    const confirmed =
        confirm(
            `Are you sure you want to delete ${student.full_name}?`
        );


    if (!confirmed) {
        return;
    }


    try {

        const response =
            await fetch(
                `${API_URL}/api/students/${id}`,
                {
                    method: "DELETE"
                }
            );


        const data =
            await response.json();


        if (!response.ok) {

            throw new Error(
                data.message ||
                "Failed to delete student"
            );

        }


        alert("Student deleted successfully!");


        await loadStudents();


    } catch (error) {

        console.error(
            "Delete Student Error:",
            error
        );

        alert(
            error.message ||
            "Failed to delete student."
        );

    }

}


// =========================================
// LOGOUT
// =========================================

function setupLogout() {

    const logoutBtn =
        document.getElementById("logoutBtn");

    if (!logoutBtn) return;


    logoutBtn.addEventListener(
        "click",
        () => {

            const confirmed =
                confirm(
                    "Are you sure you want to logout?"
                );


            if (!confirmed) return;


            localStorage.removeItem("admin");

            window.location.href =
                "admin-login.html";

        }
    );

}


// =========================================
// ESCAPE HTML
// =========================================

function escapeHTML(value) {

    if (
        value === null ||
        value === undefined
    ) {
        return "";
    }


    return String(value)

        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");

}


// =========================================
// CAPITALIZE
// =========================================

function capitalize(value) {

    if (!value) return "";

    return value.charAt(0).toUpperCase() +
           value.slice(1);

}