
const logoutLink = document.getElementById("logoutLink");

// Get CSRF token from cookie
function getLogoutCsrfToken() {
    const cookie = document.cookie
        .split("; ")
        .find(row => row.startsWith("XSRF-TOKEN="));

    return cookie
        ? decodeURIComponent(cookie.substring("XSRF-TOKEN=".length))
        : null;
}

if (logoutLink) {
    logoutLink.addEventListener("click", async function (event) {
        event.preventDefault();

        try {
            const csrfToken = getLogoutCsrfToken();

            if (!csrfToken) {
                alert("Security token not found. Please refresh the page and try again.");
                return;
            }

            const response = await fetch("/api/auth/logout", {
                method: "POST",
                headers: {
                    "X-XSRF-TOKEN": csrfToken
                }
            });

            if (response.ok) {
                window.location.replace("/login.html");
            } else {
                alert("Logout failed. Please try again.");
            }

        } catch (error) {
            alert("Unable to connect to the server.");
        }
    });
}
