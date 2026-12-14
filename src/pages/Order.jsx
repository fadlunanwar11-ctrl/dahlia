
import { useParams, Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import templates from "../data/templates";
import { apiRequest } from "../lib/api";

function Order() {
  const { slug } = useParams();
  const navigate = useNavigate();

  const [template, setTemplate] = useState(() => templates.find((item) => item.slug === slug) || null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    let active = true;
    apiRequest(`/templates/${encodeURIComponent(slug)}`, { auth: false })
      .then(({ template: remote }) => { if (active) setTemplate(remote); })
      .catch(() => { if (active) setTemplate(null); });
    return () => { active = false; };
  }, [slug]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [formData, setFormData] = useState({
    groomName: "",
    brideName: "",
    eventDate: "",
    eventTime: "",
    venue: "",
    address: "",
    customerName: "",
    email: "",
    whatsapp: "",
  });

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    if (!localStorage.getItem("dahlia-token")) {
      navigate("/account", { state: { from: `/order/${slug}` } });
      return;
    }
    setLoading(true);
    try {
      const result = await apiRequest("/orders", {
        method: "POST",
        auth: true,
        body: {
          templateSlug: slug,
          ...formData,
        },
      });
      const invitation = {
        ...result.order.invitation.data,
        id: result.order.invitation.id,
        invitationId: result.order.invitation.id,
        slug: result.order.invitation.slug,
        templateSlug: result.order.template.slug,
        published: result.order.invitation.published,
      };
      localStorage.setItem("dahlia-invitation", JSON.stringify(invitation));
      localStorage.setItem("dahlia-current-order", JSON.stringify(result.order));
      navigate(`/payment/${result.order.id}`);
    } catch (requestError) {
      setError(requestError.message || "Pesanan gagal dibuat. Coba lagi.");
    } finally {
      setLoading(false);
    }
  };

  if (!template) {
    return (
      <>
        <Navbar />
        <main className="order-error">
          <h1>Template Not Found</h1>
          <Link to="/design">Back to Catalog</Link>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />

      <main className="order-page mx-auto max-w-6xl px-6 py-12 md:px-12">
        <Link to={`/design/${slug}`} className="mb-8 inline-flex items-center gap-2 text-sm text-dahlia-muted">
          <ArrowLeft size={17} />
          Kembali ke Template
        </Link>

        <div className="order-heading text-center">
          <span>PESAN UNDANGAN</span>
          <h1>Buat Pesanan Undangan</h1>
          <p>Isi data acara dan akun. Setelah pesanan dibuat, lanjutkan konfirmasi pembayaran.</p>
        </div>

        <div className="order-layout mt-10 grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
          <form className="order-form rounded-3xl border border-dahlia-rose/10 bg-white p-6 md:p-8" onSubmit={handleSubmit}>
            <section className="form-section order-fields">
              <h2>01. Wedding Details</h2>

              <label>
                Nama Mempelai Pria
                <input
                  name="groomName"
                  value={formData.groomName}
                  onChange={handleChange}
                  required
                />
              </label>

              <label>
                Nama Mempelai Wanita
                <input
                  name="brideName"
                  value={formData.brideName}
                  onChange={handleChange}
                  required
                />
              </label>

              <div className="form-row">
                <label>
                  Tanggal Acara
                  <input
                    type="date"
                    name="eventDate"
                    value={formData.eventDate}
                    onChange={handleChange}
                    required
                  />
                </label>

                <label>
                  Waktu Acara
                  <input
                    type="time"
                    name="eventTime"
                    value={formData.eventTime}
                    onChange={handleChange}
                    required
                  />
                </label>
              </div>

              <label>
                Nama Lokasi
                <input
                  name="venue"
                  value={formData.venue}
                  onChange={handleChange}
                  required
                />
              </label>

              <label>
                Alamat Lokasi
                <textarea
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  required
                  rows="3"
                />
              </label>
            </section>

            <section className="form-section order-fields">
              <h2>02. Customer Information</h2>

              <label>
                Nama Pemesan
                <input
                  name="customerName"
                  value={formData.customerName}
                  onChange={handleChange}
                  required
                />
              </label>

              <label>
                Alamat Email
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </label>

              <label>
                Nomor WhatsApp
                <input
                  type="tel"
                  name="whatsapp"
                  value={formData.whatsapp}
                  onChange={handleChange}
                  required
                />
              </label>
            </section>

            {error && <p className="account-error" role="alert">{error}</p>}
            <button type="submit" className="order-submit" disabled={loading}>
              {loading ? "Menyimpan pesanan..." : "Buat Pesanan"}
            </button>
          </form>

          <aside className="order-summary">
            <span>RINGKASAN PESANAN</span>
            <h2>{template.name}</h2>
            <p>{template.category}</p>
            <div className="summary-divider" />
            <div className="summary-price">
              <span>Total</span>
              <strong>
                Rp{template.price.toLocaleString("id-ID")}
              </strong>
            </div>
            <small>Paket Basic · Undangan digital</small>
          </aside>
        </div>
      </main>

      <Footer />
    </>
  );
}

export default Order;
