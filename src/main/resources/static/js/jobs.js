
const JOB_API_URL = "/api/jobs";

let allJobs = [];
let isAdmin = false;

function getJobCsrfToken() {
    const cookie = document.cookie
        .split("; ")
        .find(row => row.startsWith("XSRF-TOKEN="));

    return cookie
        ? decodeURIComponent(cookie.substring("XSRF-TOKEN=".length))
        : null;
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

async function loadJobs() {
    const jobListings = document.getElementById("jobListings");

    if (!jobListings) {
        return;
    }

    try {
        // Identify the logged-in user
        const userResponse = await fetch("/api/auth/me");

        if (!userResponse.ok) {
            throw new Error("Unable to identify logged-in user");
        }

        const user = await userResponse.json();

        isAdmin =
            user.role === "ADMIN" ||
            user.role === "ROLE_ADMIN" ||
            user.authorities?.some(
                authority => authority.authority === "ROLE_ADMIN"
            );

        // Load available jobs
        const response = await fetch(JOB_API_URL);

        if (!response.ok) {
            throw new Error("Failed to load jobs");
        }

        allJobs = await response.json();
        displayJobs(allJobs);

    } catch (error) {
        console.error("Error loading jobs:", error);
        jobListings.innerHTML =
            "<p>Unable to load jobs. Please try again.</p>";
    }
}

function displayJobs(jobs) {
    const jobListings = document.getElementById("jobListings");

    const activeJobs = jobs.filter(job => job.active);

    if (activeJobs.length === 0) {
        jobListings.innerHTML = "<p>No jobs available right now.</p>";
        return;
    }

    jobListings.innerHTML = activeJobs.map(job => `
        <div class="job-card">

            <h3>${escapeHTML(job.jobTitle)}</h3>

            <p><strong>${escapeHTML(job.companyName)}</strong></p>

            <p>${escapeHTML(job.location || "Location not specified")}</p>

            <p>${escapeHTML(job.jobType || "Job type not specified")}</p>

            <p>${escapeHTML(job.salaryRange || "Salary not specified")}</p>

            <details class="job-details">

                <summary class="job-details-toggle">
                    <span>View Job Details</span>
                    <span class="details-arrow"></span>
                </summary>

                <div class="job-details-content">

                    <div class="job-description">
                        <h4>Job Description</h4>
                        <p>${escapeHTML(job.description || "No description available.")}</p>
                    </div>

                    <div class="job-requirements">
                        <h4>Requirements</h4>
                        <p>${escapeHTML(job.requirements || "No requirements specified.")}</p>
                    </div>

                </div>

            </details>

            ${!isAdmin
                ? `<button onclick="applyForJob(${Number(job.id)}, this)">
                    Apply Now
                   </button>`
                : ""
            }

        </div>
    `).join("");
}

function searchJobs() {
    const keyword = document.getElementById("jobSearch")
        .value.trim().toLowerCase();

    const location = document.getElementById("locationSearch")
        .value.trim().toLowerCase();

    const filteredJobs = allJobs.filter(job => {

        const matchesKeyword =
            (job.jobTitle || "").toLowerCase().includes(keyword) ||
            (job.companyName || "").toLowerCase().includes(keyword);

        const matchesLocation =
            (job.location || "").toLowerCase().includes(location);

        return matchesKeyword && matchesLocation;
    });

    displayJobs(filteredJobs);
}

async function applyForJob(jobId, button) {

    if (isAdmin) {
        return;
    }

    const job = allJobs.find(job => job.id === jobId);

    if (!job) {
        alert("Job not found.");
        return;
    }

    const csrfToken = getJobCsrfToken();

    if (!csrfToken) {
        showMessage("Security token not found. Please refresh the page.", "error");
        return;
    }

    button.disabled = true;
    button.textContent = "Applying...";

    const today = new Date();

    const applicationDate =
        today.getFullYear() + "-" +
        String(today.getMonth() + 1).padStart(2, "0") + "-" +
        String(today.getDate()).padStart(2, "0");

    const application = {
        companyName: job.companyName,
        jobTitle: job.jobTitle,
        location: job.location || "",
        applicationDate: applicationDate,
        status: "Applied",
        notes: "Applied through Job Portal"
    };

    try {
        const response = await fetch("/api/applications", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "X-XSRF-TOKEN": csrfToken
            },
            body: JSON.stringify(application)
        });

        if (!response.ok) {
            throw new Error("Application submission failed");
        }

        button.textContent = "Applied";
        button.disabled = true;

        showMessage("Application submitted successfully!", "success");

        if (typeof loadApplications === "function") {
            await loadApplications();
        }

        if (typeof loadStats === "function") {
            await loadStats();
        }

    } catch (error) {
        console.error("Application error:", error);

        button.disabled = false;
        button.textContent = "Apply Now";

        showMessage("Unable to submit application. Please try again.", "error");
    }
}

document.addEventListener("DOMContentLoaded", function () {

    loadJobs();

    document.getElementById("searchJobsBtn")
        .addEventListener("click", searchJobs);

});
