const user = JSON.parse(
    sessionStorage.getItem("user") || "null"
);

const token = sessionStorage.getItem("token");

function logout() {
    sessionStorage.removeItem("user");
    sessionStorage.removeItem("token");

    window.location.replace("index.html");
}

if (!user || !token || Date.parse(user.expiresAt) <= Date.now()) {
    logout();
} else {
    document.getElementById("welcome").textContent =
        `Olá, ${user.name}!`;

    document.getElementById("logoutButton")
        .addEventListener("click", logout);
}