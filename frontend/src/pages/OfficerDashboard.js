import React, { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  BookOpenText,
  ClipboardList,
  LayoutDashboard,
  PackageCheck
} from "lucide-react";
import DashboardSidebar from "../components/DashboardSidebar";
import { getJson, getSessionUser, logoutSession, requestJson } from "../services/api";
import { useLanguage } from "../context/LanguageContext";
import "../styles/OfficerDashboard.css";

function OfficerDashboard() {
  const navigate = useNavigate();
  const { language, changeLanguage } = useLanguage();
  const te = language === "te";
  const user = getSessionUser();
  const [view, setView] = useState("overview");
  const [summary, setSummary] = useState({});
  const [products, setProducts] = useState([]);
  const [reports, setReports] = useState([]);
  const [advisories, setAdvisories] = useState([]);
  const [reviewNotes, setReviewNotes] = useState({});
  const [responses, setResponses] = useState({});
  const [advisoryForm, setAdvisoryForm] = useState({ title: "", cropName: "", body: "" });
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadDashboard = useCallback(async () => {
    setError("");
    try {
      const [summaryData, productData, reportData, advisoryData] = await Promise.all([
        getJson("/api/officer/summary"),
        getJson("/api/officer/products"),
        getJson("/api/officer/reports"),
        getJson("/api/advisories")
      ]);
      setSummary(summaryData);
      setProducts(productData.products);
      setReports(reportData.reports);
      setAdvisories(advisoryData.advisories);
    } catch (loadError) {
      setError(loadError.message);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const reviewProduct = async (product, reviewStatus) => {
    setError("");
    setMessage("");
    try {
      await requestJson(`/api/officer/products/${product._id}/review`, {
        method: "PATCH",
        body: { reviewStatus, reviewNote: reviewNotes[product._id] || "" }
      });
      setMessage(te ? "ఉత్పత్తి జాబితా సమీక్షించబడింది." : "Listing review saved.");
      await loadDashboard();
    } catch (actionError) {
      setError(actionError.message);
    }
  };

  const updateReport = async (report, status) => {
    setError("");
    setMessage("");
    try {
      await requestJson(`/api/officer/reports/${report._id}`, {
        method: "PATCH",
        body: {
          status,
          officerResponse: responses[report._id] ?? report.officerResponse
        }
      });
      setMessage(te ? "రైతు నివేదిక నవీకరించబడింది." : "Farmer report updated.");
      await loadDashboard();
    } catch (actionError) {
      setError(actionError.message);
    }
  };

  const publishAdvisory = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");
    try {
      await requestJson("/api/advisories", {
        method: "POST",
        body: advisoryForm
      });
      setAdvisoryForm({ title: "", cropName: "", body: "" });
      setMessage(te ? "వ్యవసాయ సూచన ప్రచురించబడింది." : "Agricultural advisory published.");
      await loadDashboard();
    } catch (actionError) {
      setError(actionError.message);
    }
  };

  const logout = async () => {
    setError("");
    try {
      await logoutSession();
      navigate("/officer/login");
    } catch (logoutError) {
      setError(logoutError.message);
    }
  };

  const stats = [
    [te ? "సమీక్ష కోసం జాబితాలు" : "Listings to review", summary.pendingListings],
    [te ? "తెరిచి ఉన్న రైతు నివేదికలు" : "Open farmer reports", summary.openReports],
    [te ? "తీవ్రమైన నివేదికలు" : "Serious reports", summary.seriousReports],
    [te ? "ప్రచురించిన సూచనలు" : "Advisories published", summary.publishedAdvisories]
  ];

  const dashboardItems = [
    {
      key: "overview",
      label: te ? "సారాంశం" : "Overview",
      icon: LayoutDashboard
    },
    {
      key: "products",
      label: te ? "ఉత్పత్తుల సమీక్ష" : "Listing reviews",
      icon: PackageCheck,
      count: summary.pendingListings
    },
    {
      key: "reports",
      label: te ? "పంట నివేదికలు" : "Crop reports",
      icon: ClipboardList,
      count: summary.openReports
    },
    {
      key: "advisories",
      label: te ? "వ్యవసాయ సూచనలు" : "Advisories",
      icon: BookOpenText
    }
  ];

  return (
    <main className="officer-page">
      <div className="role-dashboard">
        <DashboardSidebar
          roleLabel={te ? "వ్యవసాయ అధికారి" : "Agriculture Officer"}
          userName={user?.name}
          userEmail={user?.email}
          items={dashboardItems}
          activeItem={view}
          onSelect={setView}
          onLogout={logout}
          logoutLabel={te ? "లాగ్అవుట్" : "Log out"}
        />
        <div className="role-dashboard-content">
          <header className="officer-header">
            <div>
              <Link to="/" className="officer-brand">AgriConnect</Link>
              <p>{te ? "వ్యవసాయ అధికారి" : "AGRICULTURE OFFICER"}</p>
              <h1>{te ? `నమస్కారం, ${user?.name || ""}` : `Welcome, ${user?.name || "Officer"}`}</h1>
            </div>
            <div className="officer-header-actions">
              <div className="language-switch" role="group" aria-label="Choose language">
                <button type="button" className={!te ? "active" : ""} aria-pressed={!te} onClick={() => changeLanguage("en")}>EN</button>
                <button type="button" className={te ? "active" : ""} aria-pressed={te} onClick={() => changeLanguage("te")}>తెలుగు</button>
              </div>
              <Link to="/advisories" className="officer-link">{te ? "రైతు సూచనలు" : "Public advisories"}</Link>
            </div>
          </header>

      {error && <p className="officer-alert" role="alert">{error}</p>}
      {message && <p className="officer-success" role="status">{message}</p>}

      {view === "overview" && <section className="officer-stats">
        {stats.map(([label, value]) => (
          <article className="officer-stat" key={label}>
            <span>{label}</span>
            <strong>{value ?? "—"}</strong>
          </article>
        ))}
      </section>}

      {view === "products" && <section className="officer-panel">
        <div className="officer-section-heading">
          <div>
            <span>{te ? "ధృవీకరణ" : "VERIFICATION"}</span>
            <h2>{te ? "రైతు ఉత్పత్తి జాబితాలు" : "Farmer product listings"}</h2>
          </div>
          <span className="officer-count">{products.length}</span>
        </div>
        {products.length === 0
          ? <p className="officer-empty">{te ? "సమీక్ష కోసం జాబితాలు లేవు." : "No listings are waiting for review."}</p>
          : <div className="officer-list">
            {products.map((product) => (
              <article className="officer-record" key={product._id}>
                <div className="officer-record-top">
                  <div>
                    <span className="officer-chip">{product.category}</span>
                    <h3>{product.name}</h3>
                    <p>{te ? "రైతు" : "Farmer"}: {product.seller?.name} · {product.location}</p>
                  </div>
                  <strong>₹{product.price} / {product.unit}</strong>
                </div>
                <p>{product.description || (te ? "వివరణ ఇవ్వలేదు." : "No description provided.")}</p>
                <label className="officer-field">
                  {te ? "సమీక్ష గమనిక (తిరస్కరిస్తే కారణం ఇవ్వండి)" : "Review note (include a reason when rejecting)"}
                  <input
                    value={reviewNotes[product._id] || ""}
                    maxLength={1000}
                    onChange={(event) => setReviewNotes((current) => ({
                      ...current,
                      [product._id]: event.target.value
                    }))}
                  />
                </label>
                <div className="officer-actions">
                  <button type="button" className="officer-approve" onClick={() => reviewProduct(product, "approved")}>
                    {te ? "ఆమోదించు" : "Approve listing"}
                  </button>
                  <button type="button" className="officer-reject" onClick={() => reviewProduct(product, "rejected")}>
                    {te ? "తిరస్కరించు" : "Reject listing"}
                  </button>
                </div>
              </article>
            ))}
          </div>}
      </section>}

      {view === "reports" && <section className="officer-panel">
        <div className="officer-section-heading">
          <div>
            <span>{te ? "రైతులకు సహాయం" : "FARMER SUPPORT"}</span>
            <h2>{te ? "పంట సమస్య నివేదికలు" : "Crop issue reports"}</h2>
          </div>
          <span className="officer-count">{reports.length}</span>
        </div>
        {reports.length === 0
          ? <p className="officer-empty">{te ? "తెరిచి ఉన్న నివేదికలు లేవు." : "No open crop reports."}</p>
          : <div className="officer-list">
            {reports.map((report) => (
              <article className="officer-record" key={report._id}>
                <div className="officer-record-top">
                  <div>
                    <span className={`officer-chip ${report.severity === "serious" ? "serious" : ""}`}>{report.severity}</span>
                    <h3>{report.cropName}</h3>
                    <p>{te ? "రైతు" : "Farmer"}: {report.farmer?.name} · {report.location}</p>
                  </div>
                  <span className="officer-status">{report.status}</span>
                </div>
                <p className="officer-symptoms">{report.symptoms}</p>
                <label className="officer-field">
                  {te ? "రైతుకు సూచన" : "Guidance for farmer"}
                  <textarea
                    rows="3"
                    maxLength={3000}
                    value={responses[report._id] ?? report.officerResponse ?? ""}
                    onChange={(event) => setResponses((current) => ({
                      ...current,
                      [report._id]: event.target.value
                    }))}
                  />
                </label>
                <div className="officer-actions">
                  <button type="button" className="officer-secondary" onClick={() => updateReport(report, "reviewing")}>
                    {te ? "సమీక్షలో ఉంచు" : "Mark reviewing"}
                  </button>
                  <button type="button" className="officer-approve" onClick={() => updateReport(report, "resolved")}>
                    {te ? "సమాధానం పంపి పరిష్కరించు" : "Respond and resolve"}
                  </button>
                </div>
              </article>
            ))}
          </div>}
      </section>}

      {view === "advisories" && <section className="officer-panel">
        <div className="officer-section-heading">
          <div>
            <span>{te ? "రైతులకు సమాచారం" : "FARMER INFORMATION"}</span>
            <h2>{te ? "వ్యవసాయ సూచనను ప్రచురించండి" : "Publish an agricultural advisory"}</h2>
          </div>
        </div>
        <form className="officer-advisory-form" onSubmit={publishAdvisory}>
          <label className="officer-field">
            {te ? "శీర్షిక" : "Title"}
            <input required maxLength={160} value={advisoryForm.title} onChange={(event) => setAdvisoryForm({ ...advisoryForm, title: event.target.value })} />
          </label>
          <label className="officer-field">
            {te ? "పంట (ఐచ్చికం)" : "Crop (optional)"}
            <input maxLength={100} value={advisoryForm.cropName} onChange={(event) => setAdvisoryForm({ ...advisoryForm, cropName: event.target.value })} />
          </label>
          <label className="officer-field officer-full-width">
            {te ? "మార్గదర్శకం" : "Guidance"}
            <textarea required rows="5" maxLength={5000} value={advisoryForm.body} onChange={(event) => setAdvisoryForm({ ...advisoryForm, body: event.target.value })} />
          </label>
          <button type="submit" className="officer-approve">{te ? "సూచన ప్రచురించండి" : "Publish advisory"}</button>
        </form>

        {advisories.length > 0 && (
          <p className="officer-empty">
            {te ? "ప్రచురించిన సూచనలు రైతుల సూచనల పేజీలో కనిపిస్తాయి." : "Published guidance is visible on the public advisories page."}
          </p>
        )}
      </section>}
        </div>
      </div>
    </main>
  );
}

export default OfficerDashboard;
