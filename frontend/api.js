const API_URL = "https://localhost:7085/api";

async function apiRequest(endpoint, method = "GET", body = null) {
    const token = sessionStorage.getItem("token");

    const headers = {
        "Content-Type": "application/json"
    };

    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    const options = {
        method,
        headers
    };

    if (body !== null) {
        options.body = JSON.stringify(body);
    }

    let response;

    try {
        response = await fetch(`${API_URL}${endpoint}`, options);
    } catch {
        throw new Error(
            "Não foi possível conectar ao servidor. Verifique se a API está rodando."
        );
    }

    const data = await response.json().catch(() => null);

    if (!response.ok) {
        const validationErrors = data?.errors
            ? Object.values(data.errors).flat().join(" ")
            : null;

        const error = new Error(
            data?.message ||
            validationErrors ||
            data?.title ||
            "Não foi possível realizar a operação."
        );

        error.status = response.status;

        throw error;
    }

    return data;
}