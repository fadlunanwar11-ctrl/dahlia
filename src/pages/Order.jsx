
import { useParams, Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import templates from "../data/templates";

function Order() {
  const { slug } = useParams();
  const navigate = useNavigate();

  const template = templates.find(
    (item) => item.slug === slug
  );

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

  const handleSubmit = (event) => {
    event.preventDefault();
    const order = {
      template: template.name,
      ...formData,
      createdAt: new Date().toISOString(),
    };
    const previousOrders = JSON.parse(localStorage.getItem("dahlia-orders") || "[]");
    localStorage.setItem("dahlia-orders", JSON.stringify([order, ...previousOrders]));
    const invitation = {
      templateSlug: template.slug,
      couple: { groomName: formData.groomName, brideName: formData.brideName },
      event: {
        date: formData.eventDate,
        time: formData.eventTime,
        venue: formData.venue,
        address: formData.address,
        mapsUrl: "",
      },
      cover: { guestName: "", musicUrl: "", imageData: "" },
      parents: { groomFather: "", groomMother: "", brideFather: "", brideMother: "" },
      loveStory: [{ id: Date.now(), title: "Awal Pertemuan", date: "", description: "" }],
      gallery: [],
      gift: { bankName: "", accountNumber: "", accountHolder: "", qrisImage: "" },
      published: false,
      slug: `${formData.groomName}-${formData.brideName}`
        .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
        .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
    };
    localStorage.setItem("dahlia-invitation", JSON.stringify(invitation));
    navigate("/editor");
  };

  if (!template) {
    return (
      <>
        <Navbar />
        <main className="order-error">
          <h1>Template Not Found</h1>
          <Link to="/catalog">Back to Catalog</Link>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />

      <main className="mx-auto max-w-6xl px-6 py-12 md:px-12">
        <Link to={`/catalog/${slug}`} className="mb-8 inline-flex items-center gap-2 text-sm text-dahlia-muted">
          <ArrowLeft size={17} />
          Back to Template
        </Link>

        <div className="text-center">
          <span>START YOUR ORDER</span>
          <h1>Let's Create Your Invitation</h1>
          <p>Fill in your wedding details below.</p>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_320px]">
          <form className="rounded-3xl border border-dahlia-rose/10 bg-white p-6 md:p-8" onSubmit={handleSubmit}>
            <section className="form-section">
              <h2>01. Wedding Details</h2>

              <label>
                Groom's Full Name
                <input
                  name="groomName"
                  value={formData.groomName}
                  onChange={handleChange}
                  required
                />
              </label>

              <label>
                Bride's Full Name
                <input
                  name="brideName"
                  value={formData.brideName}
                  onChange={handleChange}
                  required
                />
              </label>

              <div className="form-row">
                <label>
                  Wedding Date
                  <input
                    type="date"
                    name="eventDate"
                    value={formData.eventDate}
                    onChange={handleChange}
                    required
                  />
                </label>

                <label>
                  Wedding Time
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
                Venue Name
                <input
                  name="venue"
                  value={formData.venue}
                  onChange={handleChange}
                  required
                />
              </label>

              <label>
                Venue Address
                <textarea
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  required
                  rows="3"
                />
              </label>
            </section>

            <section className="form-section">
              <h2>02. Customer Information</h2>

              <label>
                Your Full Name
                <input
                  name="customerName"
                  value={formData.customerName}
                  onChange={handleChange}
                  required
                />
              </label>

              <label>
                Email Address
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </label>

              <label>
                WhatsApp Number
                <input
                  type="tel"
                  name="whatsapp"
                  value={formData.whatsapp}
                  onChange={handleChange}
                  required
                />
              </label>
            </section>

            <button type="submit" className="order-submit">
              Continue to Payment
            </button>
          </form>

          <aside className="order-summary">
            <span>YOUR SELECTION</span>
            <h2>{template.name}</h2>
            <p>{template.category}</p>
            <div className="summary-divider" />
            <div className="summary-price">
              <span>Total</span>
              <strong>
                Rp{template.price.toLocaleString("id-ID")}
              </strong>
            </div>
            <small>Basic Instant Invitation</small>
          </aside>
        </div>
      </main>

      <Footer />
    </>
  );
}

export default Order;
