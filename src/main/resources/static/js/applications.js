
const API_URL = "/api/applications";

let messageTimer;
const applicationRecords = new Map();

function getApplicationCsrfToken() {
    const cookie = document.cookie
        .split("; ")
        .find(row => row.startsWith("XSRF-TOKEN="));

    return cookie
        ? decodeURIComponent(cookie.substring("XSRF-TOKEN=".length))
        : null;
}

function requireApplicationCsrfToken() {
    const token = getApplicationCsrfToken();

    if (!token) {
        throw new Error("Security token not found. Please refresh the page.");
    }

    return token;
}

function escapeApplicationHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

// Show notification
function showMessage(message, type) {
    const formMessage = document.getElementById("formMessage");

    if (!formMessage) {
        return;
    }

    clearTimeout(messageTimer);

    formMessage.hidden = false;
    formMessage.textContent = message;
    formMessage.className = type;

    messageTimer = setTimeout(() => {
        formMessage.hidden = true;
        formMessage.textContent = "";
        formMessage.className = "";
    }, 3000);
}

// Load all applications
async function loadApplications() {
    try {
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error("Failed to load applications");

        const applications = await response.json();
        displayApplications(applications);
    } catch (error) {
        console.error("Error:", error);
        alert("Unable to load applications");
    }
}

// Load dashboard statistics
async function loadStats() {
    try {
        const response = await fetch(`${API_URL}/stats`);
        if (!response.ok) throw new Error("Failed to load statistics");

        const stats = await response.json();

        document.getElementById("totalCount").textContent = stats.total;
        document.getElementById("appliedCount").textContent = stats.applied;
        document.getElementById("interviewCount").textContent = stats.interview;
        document.getElementById("offeredCount").textContent = stats.offered;
        document.getElementById("rejectedCount").textContent = stats.rejected;
    } catch (error) {
        console.error("Error loading statistics:", error);
    }
}

// Update status immediately after selection
async function updateApplicationStatus(id, newStatus) {
    const currentApplication = applicationRecords.get(id);

    if (!currentApplication) {
        showMessage("Application details not found.", "error");
        return;
    }

    const dropdown = document.getElementById(`statusDropdown-${id}`);
    dropdown.disabled = true;

    const updatedApplication = {
        ...currentApplication,
        status: newStatus
    };

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                "X-XSRF-TOKEN": requireApplicationCsrfToken()
            },
            body: JSON.stringify(updatedApplication)
        });

        if (!response.ok) {
            throw new Error("Failed to update status");
        }

        showMessage("Application status updated successfully!", "success");

        await loadApplications();
        await loadStats();

    } catch (error) {
        console.error("Update status error:", error);
        showMessage("Unable to update application status.", "error");
        await loadApplications();
    }
}

// Search applications
async function searchApplications(companyName) {
    try {
        const response = await fetch(
            `${API_URL}/search?companyName=${encodeURIComponent(companyName)}`
        );

        if (!response.ok) throw new Error("Search failed");

        const applications = await response.json();
        displayApplications(applications);

    } catch (error) {
        console.error("Search error:", error);
    }
}

// Filter applications
async function filterApplications(status) {
    try {
        const response = await fetch(
            `${API_URL}/filter?status=${encodeURIComponent(status)}`
        );

        if (!response.ok) throw new Error("Filtering failed");

        const applications = await response.json();
        displayApplications(applications);

    } catch (error) {
        console.error("Filter error:", error);
    }
}

// Delete application
async function deleteApplication(id) {
    const confirmed = confirm(
        "Are you sure you want to delete this application?"
    );

    if (!confirmed) return;

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: "DELETE",
            headers: {
                "X-XSRF-TOKEN": requireApplicationCsrfToken()
            }
        });

        if (!response.ok) throw new Error("Failed to delete application");

        showMessage("Application deleted successfully!", "success");

        await loadApplications();
        await loadStats();

    } catch (error) {
        console.error("Delete error:", error);
        showMessage("Unable to delete application.", "error");
    }
}

// Display applications
function displayApplications(applications) {
    const tableBody = document.getElementById("applicationTableBody");

    if (!tableBody) {
        return;
    }

    tableBody.innerHTML = "";
    applicationRecords.clear();

    if (applications.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="6">No applications found.</td>
            </tr>
        `;
        return;
    }

    applications.forEach(application => {
        applicationRecords.set(application.id, application);

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${escapeApplicationHTML(application.companyName)}</td>
            <td>${escapeApplicationHTML(application.jobTitle)}</td>
            <td>${escapeApplicationHTML(application.location || "-")}</td>
            <td>${escapeApplicationHTML(application.applicationDate)}</td>
            <td>${escapeApplicationHTML(application.status)}</td>
            <td>
                <select
                    id="statusDropdown-${Number(application.id)}"
                    class="status-update-select"
                    onchange="updateApplicationStatus(${Number(application.id)}, this.value)"
                >
                    <option value="" selected disabled hidden>Update Status</option>
                    <option value="APPLIED">Applied</option>
                    <option value="INTERVIEW">Interview</option>
                    <option value="OFFERED">Offered</option>
                    <option value="REJECTED">Rejected</option>
                </select>

                <button onclick="deleteApplication(${Number(application.id)})">
                    Delete
                </button>
            </td>
        `;

        tableBody.appendChild(row);
    });
}

// Load logged-in candidate profile
async function loadCandidateProfile() {
    const profileName = document.getElementById("profileName");
    const profileEmail = document.getElementById("profileEmail");
    const profilePhone = document.getElementById("profilePhone");

    try {
        const response = await fetch("/api/auth/me");

        if (!response.ok) {
            throw new Error("Unable to load profile.");
        }

        const user = await response.json();

        profileName.textContent = user.fullName;
        profileEmail.textContent = user.email;
        profilePhone.textContent = user.phoneNumber || "Not added yet";

    } catch (error) {
        profileName.textContent = "Unable to load";
        profileEmail.textContent = "Unable to load";
        profilePhone.textContent = "Unable to load";

        console.error("Profile loading error:", error);
    }
}


// Page initialization
document.addEventListener("DOMContentLoaded", function () {
    loadApplications();
    loadStats();
    loadCandidateProfile();

    document.getElementById("searchInput").addEventListener(
        "input",
        event => {
            const companyName = event.target.value.trim();

            if (companyName === "") {
                loadApplications();
            } else {
                searchApplications(companyName);
            }
        }
    );

    document.getElementById("filterStatus").addEventListener(
        "change",
        event => {
            const status = event.target.value;

            if (status === "") {
                loadApplications();
            } else {
                filterApplications(status);
            }
        }
    );
});
