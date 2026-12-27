
const registerForm = document.getElementById("registerForm");
const registerMessage = document.getElementById("registerMessage");
const registerButton = document.getElementById("registerButton");

if (!registerForm || !registerMessage || !registerButton) {
    console.error("Registration form elements not found.");
} else {

registerForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const fullName = document.getElementById("fullName").value.trim();
    const email = document.getElementById("email").value.trim();
    const phoneNumber = document.getElementById("phoneNumber").value.trim();
    const password = document.getElementById("password").value;

    registerMessage.hidden = true;
    registerButton.disabled = true;
    registerButton.textContent = "Creating Account...";

    try {
        const response = await fetch("/api/auth/register", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                fullName: fullName,
                email: email,
                phoneNumber: phoneNumber,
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
            const errorMessage =
                data.message ||
                Object.values(data).flat().join(" ") ||
                `Registration failed (HTTP ${response.status}).`;

            throw new Error(errorMessage);
        }

        registerMessage.textContent =
            "Account created successfully. Redirecting to login...";

        registerMessage.style.color = "#15803d";
        registerMessage.hidden = false;

        registerForm.reset();

        setTimeout(() => {
            window.location.href = "login.html";
        }, 1500);

    } catch (error) {
        registerMessage.textContent = error.message;
        registerMessage.style.color = "#dc2626";
        registerMessage.hidden = false;

    } finally {
        registerButton.disabled = false;
        registerButton.textContent = "Create Account";
    }
});

}
