
const RESUME_API_URL = "/api/resume";

// Get CSRF token
function getResumeCsrfToken() {
    const cookie = document.cookie
        .split("; ")
        .find(row => row.startsWith("XSRF-TOKEN="));

    return cookie
        ? decodeURIComponent(cookie.substring("XSRF-TOKEN=".length))
        : null;
}

// Load existing resume filename
async function loadResume() {
    const fileNameElement = document.getElementById("resumeFileName");

    if (!fileNameElement) {
        return;
    }

    try {
        const response = await fetch(`${RESUME_API_URL}/details`);

        if (response.status === 204) {
            fileNameElement.textContent = "No resume uploaded";
            return;
        }

        if (!response.ok) {
            throw new Error("Unable to load resume details.");
        }

        const resume = await response.json();

        fileNameElement.textContent = resume.fileName;

    } catch (error) {
        fileNameElement.textContent = "Unable to load resume";
        console.error(error);
    }
}

// Upload or replace resume
async function uploadResume() {
    const fileInput = document.getElementById("resumeFile");
    const fileInput = document.getElementById("resumeFile");

    if (!fileInput || !fileInput.files.length) {
        alert("Please select a resume first.");
        return;
    }

    const file = fileInput.files[0];

    if (!file) {
        alert("Please select a resume first.");
        return;
    }

    if (file.size > 5 * 1024 * 1024) {
        alert("Resume file size must not exceed 5 MB.");
        return;
    }

    const formData = new FormData();
    formData.append("file", file);

    const csrfToken = getResumeCsrfToken();

    if (!csrfToken) {
        alert("Security token not found. Please refresh the page.");
        return;
    }

    try {
        const response = await fetch(RESUME_API_URL, {
            method: "POST",
            headers: {
                "X-XSRF-TOKEN": csrfToken
            },
            body: formData
        });

        const responseText = await response.text();
        let result = {};

        if (responseText.trim()) {
            try {
                result = JSON.parse(responseText);
            } catch {
                throw new Error(
                    `Server returned an invalid response (HTTP ${response.status}).`
                );
            }
        }

        if (!response.ok) {
            throw new Error(result.message || "Resume upload failed.");
        }

        fileInput.value = "";

        await loadResume();

        const messageElement = document.getElementById("resumeMessage");

        messageElement.textContent = "Resume uploaded successfully!";
        messageElement.className = "resume-message success";
        messageElement.hidden = false;

        setTimeout(() => {
            messageElement.hidden = true;
        }, 3000);

    } catch (error) {
        alert(error.message);
    }
}

// Connect upload button and load existing resume
document.addEventListener("DOMContentLoaded", () => {

    const uploadButton = document.getElementById("uploadResumeBtn");
    const fileInput = document.getElementById("resumeFile");

    if (!uploadButton || !fileInput) {
        return;
    }

    uploadButton.addEventListener("click", uploadResume);

    fileInput.addEventListener("change", function () {
                const fileNameElement =
                    document.getElementById("resumeFileName");

                    if (!fileNameElement) {
                        return;
                    }

                if (this.files.length > 0) {
                    fileNameElement.textContent = this.files[0].name;
                } else {
                    loadResume();
                }
            });

    loadResume();
});
