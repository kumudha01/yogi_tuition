
const API_URL = "http://localhost:5000/api/staff";

// ================= ELEMENTS =================
const $ = (id) => document.getElementById(id);

let staffList = [];
let isSaving = false;

const staffModal = $("staffModal");
const viewStaffModal = $("viewStaffModal");
const staffForm = $("staffForm");

// ================= SAFE HTML =================
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

function getStaffId(staff) {
    return staff.staff_id ?? staff.id;
}

function displayValue(value) {
    return value === null || value === undefined || value === ""
        ? "-"
        : String(value);
}

function showMessage(message, error = false) {
    const element = $("staffMessage");
    element.textContent = message;
    element.style.color = error ? "#b42318" : "#16803d";
}

function showFormMessage(message, error = true) {
    const element = $("staffFormMessage");
    element.textContent = message;
    element.style.color = error ? "#b42318" : "#16803d";
}

// ================= API REQUEST =================
async function apiRequest(url, options = {}) {
    const response = await fetch(url, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...(options.headers || {})
        }
    });

    const text = await response.text();
    let data = {};

    if (text) {
        try {
            data = JSON.parse(text);
        } catch {
            throw new Error(
                "Server returned invalid JSON. Check your Express route and API URL."
            );
        }
    }

    if (!response.ok) {
        throw new Error(
            data.message ||
            data.error ||
            `Server error: ${response.status}`
        );
    }

    return data;
}

// ================= LOAD STAFF =================
async function loadStaff() {
    const tbody = $("staffTableBody");

    tbody.innerHTML = `
        <tr>
            <td colspan="10" style="text-align:center;padding:25px">
                <i class="fa-solid fa-spinner fa-spin"></i>
                Loading staff...
            </td>
        </tr>
    `;

    try {
        const data = await apiRequest(API_URL);

        if (Array.isArray(data)) {
            staffList = data;
        } else if (Array.isArray(data.staff)) {
            staffList = data.staff;
        } else if (Array.isArray(data.data)) {
            staffList = data.data;
        } else {
            throw new Error(
                "Unexpected staff API response. Return an array of staff records."
            );
        }

        renderStaff();
        updateStatistics();
        showMessage("");
    } catch (error) {
        staffList = [];
        updateStatistics();

        tbody.innerHTML = `
            <tr>
                <td colspan="10" style="text-align:center;padding:25px">
                    Unable to load staff records.
                    Check the backend server and GET /api/staff.
                </td>
            </tr>
        `;

        showMessage(error.message, true);
    }
}

// ================= STATISTICS =================
function updateStatistics() {
    $("totalStaff").textContent = staffList.length;

    $("activeStaff").textContent = staffList.filter(
        staff => String(staff.status).toLowerCase() === "active"
    ).length;

    $("inactiveStaff").textContent = staffList.filter(
        staff => String(staff.status).toLowerCase() === "inactive"
    ).length;

    $("teacherStaff").textContent = staffList.filter(staff =>
        ["teacher", "head teacher"].includes(
            String(staff.designation || "").toLowerCase()
        )
    ).length;
}

// ================= SEARCH AND FILTER =================
function renderStaff() {
    const search = $("searchStaff").value.trim().toLowerCase();
    const subject = $("staffSubjectFilter").value.toLowerCase();
    const status = $("staffStatusFilter").value.toLowerCase();
    const className = $("staffClassFilter").value;

    const filtered = staffList.filter(staff => {
        const searchable = [
            staff.staff_code,
            staff.full_name,
            staff.email,
            staff.phone,
            staff.designation,
            staff.department,
            staff.subject,
            staff.class_name,
            staff.section
        ].join(" ").toLowerCase();

        return searchable.includes(search) &&
            (!subject ||
                String(staff.subject || "").toLowerCase() === subject) &&
            (!status ||
                String(staff.status || "").toLowerCase() === status) &&
            (!className ||
                String(staff.class_name || "") === className);
    });

    $("staffTotal").textContent =
        `Showing ${filtered.length} of ${staffList.length} staff`;

    if (!filtered.length) {
        $("staffTableBody").innerHTML = `
            <tr>
                <td colspan="10" style="text-align:center;padding:25px">
                    No staff records found.
                </td>
            </tr>
        `;
        return;
    }

    $("staffTableBody").innerHTML = filtered.map((staff, index) => {
        const id = getStaffId(staff);
        const active = String(staff.status).toLowerCase() === "active";

        const name = staff.full_name || "";
        const initials = name.trim()
            ? name.trim().charAt(0).toUpperCase()
            : "S";

        const allocation = staff.class_name
            ? `Class ${staff.class_name}${staff.section
                ? " - " + staff.section
                : ""}`
            : "Not allocated";

        return `
            <tr>
                <td>${index + 1}</td>

                <td>${escapeHTML(staff.staff_code)}</td>

                <td>
                    <span class="staff-avatar">
                        ${escapeHTML(initials)}
                    </span>
                    ${escapeHTML(name)}
                </td>

                <td>${escapeHTML(staff.email)}</td>

                <td>${escapeHTML(displayValue(staff.phone))}</td>

                <td>${escapeHTML(displayValue(staff.designation))}</td>

                <td>${escapeHTML(displayValue(staff.subject))}</td>

                <td>${escapeHTML(allocation)}</td>

                <td>
                    <span class="staff-status ${active ? "active" : "inactive"}">
                        ${escapeHTML(displayValue(staff.status))}
                    </span>
                </td>

                <td>
                    <button type="button"
                        class="staff-action view-action"
                        data-action="view"
                        data-id="${escapeHTML(id)}"
                        title="View staff">
                        <i class="fa-solid fa-eye"></i>
                    </button>

                    <button type="button"
                        class="staff-action edit-action"
                        data-action="edit"
                        data-id="${escapeHTML(id)}"
                        title="Edit staff">
                        <i class="fa-solid fa-pen"></i>
                    </button>

                    <button type="button"
                        class="staff-action delete-action"
                        data-action="delete"
                        data-id="${escapeHTML(id)}"
                        title="Delete staff">
                        <i class="fa-solid fa-trash"></i>
                    </button>
                </td>
            </tr>
        `;
    }).join("");
}

// ================= OPEN ADD STAFF MODAL =================
function openAddStaff() {
    staffForm.reset();

    $("staffId").value = "";
    $("staffModalTitle").textContent = "Add Staff";
    $("saveStaffBtn").innerHTML =
        '<i class="fa-solid fa-floppy-disk"></i> Save Staff';

    $("staffPassword").required = true;
    $("passwordStar").textContent = "*";
    $("passwordHint").textContent =
        "Required for new staff. Minimum 8 characters.";

    $("staffStatus").value = "active";
    $("staffFormMessage").textContent = "";

    staffModal.classList.add("show");
    $("staffCode").focus();
}

// ================= OPEN EDIT STAFF MODAL =================
function openEditStaff(staff) {
    staffForm.reset();

    $("staffId").value = getStaffId(staff);
    $("staffCode").value = staff.staff_code || "";
    $("staffName").value = staff.full_name || "";
    $("staffEmail").value = staff.email || "";
    $("staffPhone").value = staff.phone || "";
    $("staffQualification").value = staff.qualification || "";
    $("staffDesignation").value = staff.designation || "";
    $("staffDepartment").value = staff.department || "";
    $("staffSubject").value = staff.subject || "";
    $("allocatedClass").value = staff.class_name || "";
    $("allocatedSection").value = staff.section || "";
    $("staffStatus").value = staff.status || "active";

    // Never prefill or display an existing password.
    $("staffPassword").value = "";
    $("staffPassword").required = false;
    $("passwordStar").textContent = "";
    $("passwordHint").textContent =
        "Leave blank to keep the existing password.";

    $("staffModalTitle").textContent = "Edit Staff";
    $("saveStaffBtn").innerHTML =
        '<i class="fa-solid fa-floppy-disk"></i> Update Staff';

    $("staffFormMessage").textContent = "";

    staffModal.classList.add("show");
    $("staffCode").focus();
}

// ================= CLOSE MODALS =================
function closeStaffModal() {
    if (!isSaving) {
        staffModal.classList.remove("show");
    }
}

function closeViewStaff() {
    viewStaffModal.classList.remove("show");
}

// ================= VIEW STAFF DETAILS =================
function viewStaff(staff) {
    const name = staff.full_name || "-";

    $("viewStaffName").textContent = name;
    $("viewStaffCode").textContent =
        `Staff Code: ${displayValue(staff.staff_code)}`;

    $("viewStaffEmail").textContent = displayValue(staff.email);
    $("viewStaffPhone").textContent = displayValue(staff.phone);
    $("viewStaffQualification").textContent =
        displayValue(staff.qualification);
    $("viewStaffDesignation").textContent =
        displayValue(staff.designation);
    $("viewStaffDepartment").textContent =
        displayValue(staff.department);
    $("viewStaffSubject").textContent =
        displayValue(staff.subject);

    $("viewStaffClass").textContent = staff.class_name
        ? `Class ${staff.class_name}${staff.section
            ? " - " + staff.section
            : ""}`
        : "Not allocated";

    $("viewStaffStatus").textContent = displayValue(staff.status);

    viewStaffModal.classList.add("show");
}

// ================= ADD / UPDATE STAFF =================
staffForm.addEventListener("submit", async event => {
    event.preventDefault();

    if (isSaving) return;

    const id = $("staffId").value;
    const password = $("staffPassword").value;

    if (!id && password.length < 8) {
        showFormMessage("Password must be at least 8 characters.");
        return;
    }

    if (password && password.length < 8) {
        showFormMessage("A new password must be at least 8 characters.");
        return;
    }

    const payload = {
        staff_code: $("staffCode").value.trim(),
        full_name: $("staffName").value.trim(),
        email: $("staffEmail").value.trim(),
        phone: $("staffPhone").value.trim(),
        qualification: $("staffQualification").value.trim(),
        designation: $("staffDesignation").value,
        department: $("staffDepartment").value.trim(),
        subject: $("staffSubject").value,
        class_name: $("allocatedClass").value,
        section: $("allocatedSection").value,
        status: $("staffStatus").value
    };

    // Only include password when one was entered.
    if (password) {
        payload.password = password;
    }

    isSaving = true;
    $("saveStaffBtn").disabled = true;
    $("saveStaffBtn").textContent = "Saving...";

    try {
        const url = id
            ? `${API_URL}/${encodeURIComponent(id)}`
            : API_URL;

        await apiRequest(url, {
            method: id ? "PUT" : "POST",
            body: JSON.stringify(payload)
        });

        staffModal.classList.remove("show");

        showMessage(
            id
                ? "Staff details updated successfully."
                : "Staff added successfully."
        );

        await loadStaff();

    } catch (error) {
        showFormMessage(error.message);
    } finally {
        isSaving = false;
        $("saveStaffBtn").disabled = false;
        $("saveStaffBtn").innerHTML = id
            ? '<i class="fa-solid fa-floppy-disk"></i> Update Staff'
            : '<i class="fa-solid fa-floppy-disk"></i> Save Staff';
    }
});

// ================= VIEW / EDIT / DELETE ACTIONS =================
$("staffTableBody").addEventListener("click", async event => {
    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const id = button.dataset.id;

    const staff = staffList.find(
        item => String(getStaffId(item)) === String(id)
    );

    if (!staff) {
        showMessage("Staff record not found. Refresh the list.", true);
        return;
    }

    const action = button.dataset.action;

    if (action === "view") {
        viewStaff(staff);
        return;
    }

    if (action === "edit") {
        openEditStaff(staff);
        return;
    }

    if (action === "delete") {
        const name = staff.full_name || staff.staff_code;

        const confirmed = confirm(
            `Are you sure you want to delete ${name}?\nThis action cannot be undone.`
        );

        if (!confirmed) return;

        button.disabled = true;

        try {
            await apiRequest(
                `${API_URL}/${encodeURIComponent(id)}`,
                { method: "DELETE" }
            );

            showMessage("Staff deleted successfully.");
            await loadStaff();

        } catch (error) {
            showMessage(error.message, true);
            button.disabled = false;
        }
    }
});

// ================= SEARCH AND FILTER EVENTS =================
$("searchStaff").addEventListener("input", renderStaff);
$("staffSubjectFilter").addEventListener("change", renderStaff);
$("staffStatusFilter").addEventListener("change", renderStaff);
$("staffClassFilter").addEventListener("change", renderStaff);

$("refreshStaffBtn").addEventListener("click", loadStaff);

// ================= MODAL BUTTONS =================
$("addStaffBtn").addEventListener("click", openAddStaff);
$("closeStaffModal").addEventListener("click", closeStaffModal);
$("cancelStaffBtn").addEventListener("click", closeStaffModal);
$("closeViewStaff").addEventListener("click", closeViewStaff);
$("viewCloseBtn").addEventListener("click", closeViewStaff);

staffModal.addEventListener("click", event => {
    if (event.target === staffModal) closeStaffModal();
});

viewStaffModal.addEventListener("click", event => {
    if (event.target === viewStaffModal) closeViewStaff();
});

document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
        closeStaffModal();
        closeViewStaff();
    }
});

// ================= SIDEBAR MENU =================
$("menuBtn").addEventListener("click", () => {
    $("sidebar").classList.toggle("active");
});

// ================= ADMIN NAME =================
try {
    const adminData = JSON.parse(localStorage.getItem("admin") || "null");

    if (adminData) {
        $("adminName").textContent =
            adminData.full_name || adminData.name || "Admin";
    }
} catch {
    $("adminName").textContent = "Admin";
}

// ================= LOGOUT =================
// Adjust this to match the authentication keys and login page
// already used by your existing admin dashboard.
$("logoutBtn").addEventListener("click", () => {
    if (!confirm("Are you sure you want to logout?")) return;

    localStorage.removeItem("admin");
    window.location.href = "admin-login.html";
});

// ================= INITIAL LOAD =================
loadStaff();
