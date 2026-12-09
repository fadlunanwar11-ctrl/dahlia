import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, LockKeyhole, Mail, User } from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

function Account() {
  const navigate = useNavigate();
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [existing, setExisting] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("dahlia-account"));
    } catch {
      return null;
    }
  });

  function updateField(event) {
    setForm((previous) => ({ ...previous, [event.target.name]: event.target.value }));
  }

  function submit(event) {
    event.preventDefault();
    setError("");
    if (!form.email.trim() || !form.password.trim() || (mode === "register" && !form.name.trim())) {
      setError("Lengkapi semua data yang diperlukan.");
      return;
    }
    const account = {
      name: mode === "register" ? form.name.trim() : existing?.name || form.email.split("@")[0],
      email: form.email.trim(),
    };
    localStorage.setItem("dahlia-account", JSON.stringify(account));
    setExisting(account);
    navigate("/dashboard");
  }

  function logout() {
    localStorage.removeItem("dahlia-account");
    setExisting(null);
    setMode("login");
  }

  return (
    <>
      <Navbar />
      <main className="grid min-h-[620px] place-items-center bg-dahlia-cream px-6 py-16">
        <section className="w-full max-w-md rounded-3xl bg-white p-8 shadow-[0_20px_60px_rgba(77,55,52,.10)]">
          <span className="account-label">DAHLIA ACCOUNT</span>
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
                <button type="button" className={mode === "login" ? "active" : ""} onClick={() => setMode("login")}>Masuk</button>
                <button type="button" className={mode === "register" ? "active" : ""} onClick={() => setMode("register")}>Daftar</button>
              </div>
              <form onSubmit={submit}>
                {mode === "register" && (
                  <label><span><User size={16} /> Nama Lengkap</span><input name="name" value={form.name} onChange={updateField} placeholder="Nama Anda" /></label>
                )}
                <label><span><Mail size={16} /> Email</span><input type="email" name="email" value={form.email} onChange={updateField} placeholder="nama@email.com" /></label>
                <label><span><LockKeyhole size={16} /> Kata Sandi</span><input type="password" name="password" value={form.password} onChange={updateField} placeholder="Minimal 6 karakter" /></label>
                {error && <p className="account-error">{error}</p>}
                <button type="submit" className="account-submit">{mode === "login" ? "Masuk" : "Daftar"} <ArrowRight size={17} /></button>
              </form>
            </>
          )}
        </section>
      </main>
      <Footer />
    </>
  );
}

export default Account;
