
const loginForm = document.getElementById("loginForm");
const loginMessage = document.getElementById("loginMessage");
const loginButton = document.getElementById("loginButton");

if (!loginForm || !loginMessage || !loginButton) {
    console.error("Login form elements not found.");
} else {

loginForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    loginMessage.hidden = true;
    loginButton.disabled = true;
    loginButton.textContent = "Logging in...";

    try {
        const response = await fetch("/api/auth/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email: email,
                password: password
            })
        });

        const responseText = await response.text();

        let data = {};

        if (responseText.trim()) {
            try {
                data = JSON.parse(responseText);
            } catch {
                throw new Error(
                    `Server returned an invalid response (HTTP ${response.status}).`
                );
            }
        }

        if (!response.ok) {
            throw new Error(
                data.message || `Login failed (HTTP ${response.status}).`
            );
        }

        loginMessage.textContent = "Login successful. Redirecting...";
        loginMessage.style.color = "#15803d";
        loginMessage.hidden = false;

        if (data.role === "ROLE_ADMIN") {
            window.location.href = "admin.html";
        } else {
            window.location.href = "index.html";
        }

    } catch (error) {
        loginMessage.textContent = error.message;
        loginMessage.style.color = "#dc2626";
        loginMessage.hidden = false;

    } finally {
        loginButton.disabled = false;
        loginButton.textContent = "Login";
    }
});

}