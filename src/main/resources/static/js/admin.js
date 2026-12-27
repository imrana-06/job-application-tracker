
const ADMIN_JOB_API_URL = "/api/jobs";

let editingJobId = null;

let adminMessageTimer;

function getAdminCsrfToken() {
    const cookie = document.cookie
        .split("; ")
        .find(row => row.startsWith("XSRF-TOKEN="));

    return cookie
        ? decodeURIComponent(cookie.substring("XSRF-TOKEN=".length))
        : null;
}

function requireAdminCsrfToken() {
    const token = getAdminCsrfToken();

    if (!token) {
        throw new Error("Security token not found. Please refresh the page.");
    }

    return token;
}

function escapeAdminHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

// Display notification
function showJobMessage(message, type) {
    const messageElement = document.getElementById("jobFormMessage");

    if (!messageElement) {
        return;
    }

    clearTimeout(adminMessageTimer);

    messageElement.hidden = false;
    messageElement.textContent = message;
    messageElement.className = type;

    adminMessageTimer = setTimeout(() => {
        messageElement.hidden = true;
        messageElement.textContent = "";
        messageElement.className = "";
    }, 3000);
}

// Load all jobs
async function loadAdminJobs() {
    const container = document.getElementById("adminJobListings");

    if (!container) {
        return;
    }

    try {
        const response = await fetch(ADMIN_JOB_API_URL);

        if (!response.ok) {
            throw new Error("Failed to load jobs");
        }

        const jobs = await response.json();

        displayAdminJobs(jobs);

    } catch (error) {
        console.error("Error:", error);
        container.innerHTML = "<p>Unable to load job listings.</p>";
    }
}

// Display jobs in admin panel
function displayAdminJobs(jobs) {
    const container = document.getElementById("adminJobListings");

    if (jobs.length === 0) {
        container.innerHTML = "<p>No jobs have been posted yet.</p>";
        return;
    }

    container.innerHTML = jobs.map(job => `
        <div class="job-card">
            <h3>${escapeAdminHTML(job.jobTitle)}</h3>

            <p><strong>${escapeAdminHTML(job.companyName)}</strong></p>

            <p>${escapeAdminHTML(job.location || "Location not specified")}</p>

            <p>${escapeAdminHTML(job.jobType || "Job type not specified")}</p>

            <p>Status: ${job.active ? "Active" : "Inactive"}</p>

            <button onclick="editJob(${Number(job.id)})">Edit Job</button>

           <button onclick="toggleJobStatus(${Number(job.id)})">
                ${job.active ? "Deactivate Job" : "Activate Job"}
            </button>

            <button onclick="deleteJob(${Number(job.id)})">Delete Job</button>
        </div>
    `).join("");
}

// Post a new job
async function postJob(event) {
    event.preventDefault();

    const job = {
        companyName: document.getElementById("jobCompanyName").value.trim(),
        jobTitle: document.getElementById("jobTitleName").value.trim(),
        location: document.getElementById("jobLocation").value.trim(),
        jobType: document.getElementById("jobType").value,
        salaryRange: document.getElementById("salaryRange").value.trim(),
        description: document.getElementById("jobDescription").value.trim(),
        requirements: document.getElementById("jobRequirements").value.trim(),
        active: true
    };

    const isEditing = editingJobId !== null;

    const url = isEditing
        ? `${ADMIN_JOB_API_URL}/${editingJobId}`
        : ADMIN_JOB_API_URL;

    try {
        const response = await fetch(url, {
            method: isEditing ? "PUT" : "POST",
           headers: {
               "Content-Type": "application/json",
               "X-XSRF-TOKEN": requireAdminCsrfToken()
           },
            body: JSON.stringify(job)
        });

        if (!response.ok) {
            throw new Error("Failed to save job");
        }

        showJobMessage(
            isEditing
                ? "Job updated successfully!"
                : "Job posted successfully!",
            "success"
        );

        editingJobId = null;

        document.getElementById("cancelEditButton").hidden = true;

        document.getElementById("jobForm").reset();

        document.querySelector("#jobForm button[type='submit']")
            .textContent = "Post Job";

        loadAdminJobs();

    } catch (error) {
        console.error("Error:", error);

        showJobMessage(
            isEditing
                ? "Unable to update job."
                : "Unable to post job.",
            "error"
        );
    }
}


// Delete a job
async function deleteJob(id) {
    const confirmed = confirm("Are you sure you want to delete this job?");

    if (!confirmed) {
        return;
    }

    try {
        const response = await fetch(`${ADMIN_JOB_API_URL}/${id}`, {
            method: "DELETE",
            headers: {
                "X-XSRF-TOKEN": requireAdminCsrfToken()
            }
        });

        if (!response.ok) {
            throw new Error("Failed to delete job");
        }

        showJobMessage("Job deleted successfully!", "success");

        loadAdminJobs();

    } catch (error) {
        console.error("Delete error:", error);
        showJobMessage("Unable to delete job.", "error");
    }
}

// Load an existing job into the form
async function editJob(id) {
    try {
        const response = await fetch(`${ADMIN_JOB_API_URL}/${id}`);

        if (!response.ok) {
            throw new Error("Failed to fetch job");
        }

        const job = await response.json();

        editingJobId = id;

        document.getElementById("jobCompanyName").value = job.companyName;
        document.getElementById("jobTitleName").value = job.jobTitle;
        document.getElementById("jobLocation").value = job.location || "";
        document.getElementById("jobType").value = job.jobType || "";
        document.getElementById("salaryRange").value = job.salaryRange || "";
        document.getElementById("jobDescription").value = job.description || "";
        document.getElementById("jobRequirements").value = job.requirements || "";

        document.querySelector("#jobForm button[type='submit']")
            .textContent = "Update Job";

        document.getElementById("cancelEditButton").hidden = false;

        document.getElementById("jobForm").scrollIntoView({
            behavior: "smooth"
        });

    } catch (error) {
        console.error("Edit error:", error);
        showJobMessage("Unable to load job for editing.", "error");
    }
}

// Cancel editing an existing job
function cancelEdit() {
    editingJobId = null;

    document.getElementById("jobForm").reset();

    document.querySelector("#jobForm button[type='submit']")
        .textContent = "Post Job";

    document.getElementById("cancelEditButton").hidden = true;
}

// Activate or deactivate a job
async function toggleJobStatus(id) {
    try {
        // Get the existing job details
        const response = await fetch(`${ADMIN_JOB_API_URL}/${id}`);

        if (!response.ok) {
            throw new Error("Failed to fetch job");
        }

        const job = await response.json();

        // Change the job status
        job.active = !job.active;

        // Update the job in the database
        const updateResponse = await fetch(`${ADMIN_JOB_API_URL}/${id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                "X-XSRF-TOKEN": requireAdminCsrfToken()
            },
            body: JSON.stringify(job)
        });

        if (!updateResponse.ok) {
            throw new Error("Failed to update job status");
        }

        showJobMessage(
            job.active
                ? "Job activated successfully!"
                : "Job deactivated successfully!",
            "success"
        );

        loadAdminJobs();

    } catch (error) {
        console.error("Status update error:", error);
        showJobMessage("Unable to update job status.", "error");
    }
}

// Initialize admin page
document.addEventListener("DOMContentLoaded", function () {
    loadAdminJobs();

    document.getElementById("jobForm")
        .addEventListener("submit", postJob);

    document.getElementById("cancelEditButton")
        .addEventListener("click", cancelEdit);
});
