const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");

function showMessage(text, type = "error") {
    const message = document.getElementById("message");

    message.textContent = text;
    message.className = `message ${type}`;
}

function saveSession(data) {
    sessionStorage.setItem("token", data.token);

    sessionStorage.setItem("user", JSON.stringify({
        id: data.id,
        name: data.name,
        email: data.email,
        expiresAt: data.expiresAt
    }));
}

if (loginForm) {
    loginForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const button = loginForm.querySelector("button");

        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;

        button.disabled = true;
        button.textContent = "Entrando...";

        showMessage("");

        try {
            const data = await apiRequest("/auth/login", "POST", {
                email,
                password
            });

            saveSession(data);

            window.location.href = "dashboard.html";

        } catch (error) {
            showMessage(error.message);
        } finally {
            button.disabled = false;
            button.textContent = "Entrar";
        }
    });
}

if (registerForm) {
    registerForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const button = registerForm.querySelector("button");

        const name = document.getElementById("name").value.trim();
        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;

        const confirmPassword =
            document.getElementById("confirmPassword").value;

        if (password !== confirmPassword) {
            showMessage("As senhas não coincidem.");
            return;
        }

        button.disabled = true;
        button.textContent = "Criando conta...";

        showMessage("");

        try {
            const data = await apiRequest("/auth/register", "POST", {
                name,
                email,
                password
            });

            saveSession(data);

            window.location.href = "dashboard.html";

        } catch (error) {
            showMessage(error.message);
        } finally {
            button.disabled = false;
            button.textContent = "Criar conta";
        }
    });
}