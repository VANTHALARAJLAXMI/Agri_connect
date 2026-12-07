import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getJson, getSessionUser, requestJson } from "../services/api";
import { useLanguage } from "../context/LanguageContext";
import "../styles/OfficerDashboard.css";

function CropReports() {
  const { language } = useLanguage();
  const te = language === "te";
  const user = getSessionUser();
  const [reports, setReports] = useState([]);
  const [form, setForm] = useState({ cropName: "", symptoms: "", severity: "medium" });
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadReports = useCallback(async () => {
    try {
      const { reports: rows } = await getJson("/api/reports/mine");
      setReports(rows);
    } catch (loadError) {
      setError(loadError.message);
    }
  }, []);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  const submitReport = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");
    try {
      await requestJson("/api/reports", {
        method: "POST",
        body: { ...form, location: user?.location || "" }
      });
      setForm({ cropName: "", symptoms: "", severity: "medium" });
      setMessage(te ? "మీ పంట నివేదిక వ్యవసాయ అధికారికి పంపబడింది." : "Your crop report was sent to an agriculture officer.");
      await loadReports();
    } catch (submitError) {
      setError(submitError.message);
    }
  };

  return (
    <main className="officer-page officer-reports-page">
      <header className="officer-header">
        <div>
          <Link to="/dashboard" className="officer-brand">{te ? "రైతు డ్యాష్‌బోర్డ్‌కు తిరిగి" : "Back to farmer dashboard"}</Link>
          <h1>{te ? "పంట సమస్య నివేదిక" : "Report a crop issue"}</h1>
          <p>{te ? "మీ వివరాలు వ్యవసాయ అధికారి సమీక్ష కోసం పంపబడతాయి." : "Your report will be sent to an agriculture officer for review."}</p>
        </div>
        <Link to="/advisories" className="officer-link">{te ? "వ్యవసాయ సూచనలు" : "Advisories"}</Link>
      </header>

      {error && <p className="officer-alert" role="alert">{error}</p>}
      {message && <p className="officer-success" role="status">{message}</p>}

      <section className="officer-panel">
        <form className="officer-advisory-form" onSubmit={submitReport}>
          <label className="officer-field">
            {te ? "పంట పేరు" : "Crop name"}
            <input required maxLength={120} value={form.cropName} onChange={(event) => setForm({ ...form, cropName: event.target.value })} />
          </label>
          <label className="officer-field">
            {te ? "తీవ్రత" : "Severity"}
            <select className="agri-select" value={form.severity} onChange={(event) => setForm({ ...form, severity: event.target.value })}>
              <option value="low">{te ? "తక్కువ" : "Low"}</option>
              <option value="medium">{te ? "మధ్యస్థం" : "Medium"}</option>
              <option value="serious">{te ? "తీవ్రమైనది" : "Serious"}</option>
            </select>
          </label>
          <label className="officer-field officer-full-width">
            {te ? "లక్షణాలు మరియు సమస్య వివరాలు" : "Symptoms and issue details"}
            <textarea required rows="5" maxLength={3000} value={form.symptoms} onChange={(event) => setForm({ ...form, symptoms: event.target.value })} />
          </label>
          <button type="submit" className="officer-approve">{te ? "నివేదిక పంపండి" : "Submit report"}</button>
        </form>
      </section>

      <section className="officer-panel">
        <h2>{te ? "నా నివేదికలు" : "My reports"}</h2>
        {reports.length === 0
          ? <p className="officer-empty">{te ? "ఇంకా నివేదికలు పంపలేదు." : "You have not submitted any reports yet."}</p>
          : <div className="officer-list">
            {reports.map((report) => (
              <article className="officer-record" key={report._id}>
                <div className="officer-record-top">
                  <div>
                    <span className={`officer-chip ${report.severity === "serious" ? "serious" : ""}`}>{report.severity}</span>
                    <h3>{report.cropName}</h3>
                  </div>
                  <span className="officer-status">{report.status}</span>
                </div>
                <p>{report.symptoms}</p>
                {report.officerResponse && (
                  <div className="officer-response">
                    <strong>{te ? "అధికారి సూచన" : "Officer guidance"}</strong>
                    <p>{report.officerResponse}</p>
                  </div>
                )}
              </article>
            ))}
          </div>}
      </section>
    </main>
  );
}

export default CropReports;
