const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export async function apiRequest(path, { method = "GET", body, auth = false } = {}) {
  const headers = { "Content-Type": "application/json" };
  const token = localStorage.getItem("dahlia-token");
  if (auth && token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers,
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    if (response.status === 401 && auth) {
      localStorage.removeItem("dahlia-token");
      localStorage.removeItem("dahlia-account");
    }
    throw new Error(data.message || "Permintaan ke server gagal.");
  }
  return data;
}

export async function uploadImage(imageData) {
  const image = await fetch(imageData).then((response) => response.blob());
  if (image.size > 5 * 1024 * 1024) throw new Error("Ukuran gambar maksimal 5 MB.");

  const formData = new FormData();
  formData.append("image", image, "invitation-image.webp");
  const headers = {};
  const token = localStorage.getItem("dahlia-token");
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(`${API_BASE_URL}/uploads`, { method: "POST", headers, body: formData });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 401) {
      localStorage.removeItem("dahlia-token");
      localStorage.removeItem("dahlia-account");
    }
    throw new Error(data.message || "Gagal mengunggah gambar.");
  }

  return new URL(data.url, new URL(API_BASE_URL).origin).toString();
}

export async function submitPaymentProof(orderId, { reference, note, proof }) {
  const formData = new FormData();
  formData.append("reference", reference);
  formData.append("note", note);
  formData.append("proof", proof);
  const token = localStorage.getItem("dahlia-token");
  const response = await fetch(`${API_BASE_URL}/orders/${encodeURIComponent(orderId)}/payment-submission`, {
    method: "POST",
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: formData,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 401) {
      localStorage.removeItem("dahlia-token");
      localStorage.removeItem("dahlia-account");
    }
    throw new Error(data.message || "Bukti pembayaran gagal dikirim.");
  }
  return data;
}

export async function fetchPaymentProof(orderId) {
  const token = localStorage.getItem("dahlia-token");
  const response = await fetch(`${API_BASE_URL}/orders/${encodeURIComponent(orderId)}/payment-proof`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    if (response.status === 401) {
      localStorage.removeItem("dahlia-token");
      localStorage.removeItem("dahlia-account");
    }
    throw new Error(data.message || "Bukti pembayaran gagal dimuat.");
  }
  return response.blob();
}

export { API_BASE_URL };