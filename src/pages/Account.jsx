import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ArrowRight, LockKeyhole, Mail, User } from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { apiRequest } from "../lib/api";

function readAccount() {
  try {
    if (!localStorage.getItem("dahlia-token")) return null;
    return JSON.parse(localStorage.getItem("dahlia-account"));
  } catch {
    return null;
  }
}

function Account() {
  const navigate = useNavigate();
  const location = useLocation();
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [existing, setExisting] = useState(readAccount);

  function updateField(event) {
    setForm((previous) => ({ ...previous, [event.target.name]: event.target.value }));
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    if (!form.email.trim() || !form.password || (mode === "register" && !form.name.trim())) {
      setError("Lengkapi semua data yang diperlukan.");
      return;
    }
    if (mode === "register" && form.password.length < 8) {
      setError("Kata sandi minimal 8 karakter.");
      return;
    }

    setLoading(true);
    try {
      const endpoint = mode === "register" ? "/auth/register" : "/auth/login";
      const result = await apiRequest(endpoint, {
        method: "POST",
        auth: false,
        body: {
          ...(mode === "register" ? { name: form.name.trim() } : {}),
          email: form.email.trim(),
          password: form.password,
        },
      });
      try {
        localStorage.setItem("dahlia-token", result.token);
        localStorage.setItem("dahlia-account", JSON.stringify(result.user));
      } catch (storageError) {
        console.error("Sesi akun tidak dapat disimpan di browser.", storageError);
        setError("Login berhasil, tetapi sesi tidak dapat disimpan. Periksa ruang penyimpanan browser lalu coba lagi.");
        return;
      }
      setExisting(result.user);
      navigate(location.state?.from || "/dashboard", { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  function logout() {
    localStorage.removeItem("dahlia-token");
    localStorage.removeItem("dahlia-account");
    setExisting(null);
    setMode("login");
  }

  return (
    <>
      <Navbar />
      <main className="account-page grid min-h-[680px] place-items-center bg-dahlia-cream px-6 py-16">
        <div className="account-shell">
          <aside className="account-editorial">
            <span>AN INVITATION, YOUR WAY</span>
            <h2>Awali hari istimewa dengan kisah kalian.</h2>
            <p>Masuk ke ruang personal Dahlia untuk merangkai undangan yang terasa dekat, indah, dan sepenuhnya milik kalian.</p>
            <div className="account-monogram" aria-hidden="true"><span>A</span><i>&</i><span>A</span></div>
            <small>THE DAHLIA EXPERIENCE</small>
          </aside>
          <section className="account-card">
          <span className="account-label">RUANG PERSONAL DAHLIA</span>
          {existing ? (
            <div className="account-profile">
              <div className="account-avatar">{existing.name?.charAt(0).toUpperCase()}</div>
              <h1>Halo, {existing.name}</h1>
              <p>{existing.email}</p>
              <button type="button" onClick={() => navigate("/dashboard")}>Buka Dashboard <ArrowRight size={17} /></button>
              <button type="button" className="account-secondary" onClick={() => navigate("/guests")}>Kelola Tamu</button>
              <button type="button" className="account-text" onClick={logout}>Keluar</button>
            </div>
          ) : (
            <>
              <h1>{mode === "login" ? "Masuk ke Akun" : "Buat Akun Dahlia"}</h1>
              <p className="account-description">
                {mode === "login"
                  ? "Akses editor undangan dan kelola tamu Anda."
                  : "Daftar untuk mulai membuat undangan digital."}
              </p>
              <div className="account-tabs">
                <button type="button" className={mode === "login" ? "active" : ""} onClick={() => { setMode("login"); setError(""); }}>Masuk</button>
                <button type="button" className={mode === "register" ? "active" : ""} onClick={() => { setMode("register"); setError(""); }}>Daftar</button>
              </div>
              <form onSubmit={submit}>
                {mode === "register" && (
                  <label><span><User size={16} /> Nama Lengkap</span><input name="name" value={form.name} onChange={updateField} placeholder="Nama Anda" required /></label>
                )}
                <label><span><Mail size={16} /> Email</span><input type="email" name="email" value={form.email} onChange={updateField} placeholder="nama@email.com" required /></label>
                <label><span><LockKeyhole size={16} /> Kata Sandi</span><input type="password" name="password" value={form.password} onChange={updateField} placeholder="Minimal 8 karakter" minLength={8} required /></label>
                {error && <p className="account-error" role="alert">{error}</p>}
                <button type="submit" className="account-submit" disabled={loading}>
                  {loading ? "Memproses..." : mode === "login" ? "Masuk" : "Daftar"} <ArrowRight size={17} />
                </button>
              </form>
            </>
          )}
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}

export default Account;