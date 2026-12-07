import React, { useEffect, useState } from "react";
import {
  ClipboardList,
  FileText,
  LayoutDashboard,
  MapPinned,
  Package,
  Users
} from "lucide-react";
import DashboardSidebar from "../components/DashboardSidebar";
import { getJson, logoutSession, requestJson, getSessionUser } from "../services/api";
import { useLanguage } from "../context/LanguageContext";

const initialContentForm = {
  schemeName: "",
  description: "",
  eligibility: "",
  benefits: "",
  applicationLink: ""
};
const initialCropForm = { cropName: "", soilType: "", season: "", description: "" };
const initialOfficerForm = { name: "", email: "", phone: "", password: "" };

function AdminDashboard() {
  const { language, changeLanguage } = useLanguage();
  const te = language === "te";
  const user = getSessionUser();
  const [tab, setTab] = useState("overview");
  const [summary, setSummary] = useState({});
  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [locations, setLocations] = useState([]);
  const [stateOptions, setStateOptions] = useState([]);
  const [districtOptions, setDistrictOptions] = useState([]);
  const [subdistrictOptions, setSubdistrictOptions] = useState([]);
  const [villageOptions, setVillageOptions] = useState([]);
  const [villageLoading, setVillageLoading] = useState(false);
  const [manualVillage, setManualVillage] = useState(false);
  const [content, setContent] = useState({ marketPrices: [], schemes: [], crops: [] });
  const [locationForm, setLocationForm] = useState({
    level: "district",
    state: "",
    stateLgdCode: "",
    district: "",
    districtLgdCode: "",
    subdistrict: "",
    subdistrictLgdCode: "",
    name: ""
  });
  const [priceForm, setPriceForm] = useState({
    cropName: "", marketName: "", price: "", unit: "quintal"
  });
  const [schemeForm, setSchemeForm] = useState(initialContentForm);
  const [cropForm, setCropForm] = useState(initialCropForm);
  const [officerForm, setOfficerForm] = useState(initialOfficerForm);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const displayLocation = (value, level, row) => {
    if (!value) return "—";
    const match = locations.find((location) =>
      location.level === level &&
      location.name === value &&
      (level === "state" || (
        location.state === row.state &&
        (level === "district" || location.district === row.district)
      ))
    );
    return te && match?.nameTe ? match.nameTe : value;
  };

  const logout = async () => {
    setError("");
    try {
      await logoutSession();
      window.location.assign("/admin/login");
    } catch (logoutError) {
      setError(logoutError.message);
    }
  };

  const load = async () => {
    setError("");
    try {
      const [summaryData, userData, productData, orderData, contentData, locationData, statesData] =
        await Promise.all([
          getJson("/api/admin/summary"),
          getJson("/api/admin/users"),
          getJson("/api/admin/products"),
          getJson("/api/admin/orders"),
          getJson("/api/admin/content"),
          getJson("/api/locations/admin/all"),
          getJson("/api/locations?level=state")
        ]);
      setSummary(summaryData);
      setUsers(userData.users);
      setProducts(productData.products);
      setOrders(orderData.orders);
      setContent(contentData);
      setLocations(locationData.locations);
      setStateOptions(statesData.locations);
    } catch (loadError) {
      setError(loadError.message);
    }
  };

  useEffect(() => { load(); }, []);

  useEffect(() => {
    if (!locationForm.state) {
      setDistrictOptions([]);
      return;
    }
    const query = new URLSearchParams({
      level: "district",
      state: locationForm.state
    });
    if (locationForm.stateLgdCode) query.set("stateCode", locationForm.stateLgdCode);
    getJson(`/api/locations?${query.toString()}`)
      .then(({ locations: rows }) => setDistrictOptions(rows))
      .catch((loadError) => setError(loadError.message));
  }, [locationForm.state, locationForm.stateLgdCode]);

  useEffect(() => {
    if (!locationForm.state || !locationForm.district) {
      setSubdistrictOptions([]);
      return;
    }
    const query = new URLSearchParams({
      level: "subdistrict",
      state: locationForm.state,
      district: locationForm.district
    });
    if (locationForm.stateLgdCode) query.set("stateCode", locationForm.stateLgdCode);
    if (locationForm.districtLgdCode) query.set("districtCode", locationForm.districtLgdCode);
    getJson(`/api/locations?${query.toString()}`)
      .then(({ locations: rows }) => setSubdistrictOptions(rows))
      .catch((loadError) => setError(loadError.message));
  }, [
    locationForm.state,
    locationForm.stateLgdCode,
    locationForm.district,
    locationForm.districtLgdCode
  ]);

  useEffect(() => {
    if (
      locationForm.level !== "village" ||
      !locationForm.state ||
      !locationForm.district ||
      !locationForm.subdistrict
    ) {
      setVillageOptions([]);
      setVillageLoading(false);
      return undefined;
    }

    let active = true;
    const query = new URLSearchParams({
      level: "village",
      state: locationForm.state,
      district: locationForm.district,
      subdistrict: locationForm.subdistrict,
      page: "1",
      limit: "1000"
    });
    if (locationForm.stateLgdCode) query.set("stateCode", locationForm.stateLgdCode);
    if (locationForm.districtLgdCode) query.set("districtCode", locationForm.districtLgdCode);
    if (locationForm.subdistrictLgdCode) query.set("subdistrictCode", locationForm.subdistrictLgdCode);
    setVillageLoading(true);
    setVillageOptions([]);
    getJson(`/api/locations?${query.toString()}`)
      .then(({ locations: rows }) => {
        if (active) setVillageOptions(rows);
      })
      .catch((loadError) => {
        if (active) setError(loadError.message);
      })
      .finally(() => {
        if (active) setVillageLoading(false);
      });

    return () => { active = false; };
  }, [
    locationForm.level,
    locationForm.state,
    locationForm.stateLgdCode,
    locationForm.district,
    locationForm.districtLgdCode,
    locationForm.subdistrict,
    locationForm.subdistrictLgdCode
  ]);

  const runAction = async (path, options, successMessage) => {
    setMessage("");
    setError("");
    try {
      await requestJson(path, options);
      setMessage(successMessage);
      await load();
    } catch (actionError) {
      setError(actionError.message);
    }
  };

  const addLocation = (event) => {
    event.preventDefault();
    runAction("/api/locations", {
      method: "POST",
      body: locationForm
    }, te ? "ప్రాంతం జోడించబడింది." : "Location added.");
    setLocationForm((current) => ({ ...current, name: "" }));
  };

  const importLocations = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setError("");
    setMessage("");
    let importedRows = 0;
    try {
      const rows = JSON.parse(await file.text());
      if (!Array.isArray(rows) || rows.length === 0) {
        throw new Error(te ? "JSON ఫైల్‌లో వరుసలు లేవు." : "The JSON file must contain a non-empty array.");
      }
      const hasLgdFields = rows.some((row) =>
        row && typeof row === "object" &&
        ("level" in row || "lgdCode" in row)
      );
      const importRows = hasLgdFields
        ? [...rows].sort((left, right) => ({
          state: 0,
          district: 1,
          subdistrict: 2,
          village: 3
        }[left.level] ?? 4) - ({
          state: 0,
          district: 1,
          subdistrict: 2,
          village: 3
        }[right.level] ?? 4))
        : rows;
      const batchSize = 250;
      for (let index = 0; index < importRows.length; index += batchSize) {
        const batch = importRows.slice(index, index + batchSize);
        const result = await requestJson("/api/locations/import", {
          method: "POST",
          body: { rows: batch }
        });
        importedRows += result.importedRows;
        setMessage(`${importedRows}/${importRows.length} ${te ? "వరుసలు దిగుమతి అయ్యాయి..." : "location rows imported..."}`);
      }
      setMessage(`${importedRows} ${te ? "వరుసలు దిగుమతి అయ్యాయి." : "location rows imported."}`);
      await load();
    } catch (importError) {
      setError(importError instanceof SyntaxError
        ? (te ? "JSON ఫైల్ చదవలేకపోయాము." : "The file must contain valid JSON.")
        : importedRows
          ? `${te ? "దిగుమతి ఆగింది. ఇప్పటికే దిగుమతి చేసిన వరుసలు" : `Import stopped after ${importedRows} rows:`} ${importError.message}`
          : importError.message);
    } finally {
      event.target.value = "";
    }
  };

  const addPrice = (event) => {
    event.preventDefault();
    runAction("/api/market", {
      method: "POST",
      body: { ...priceForm, price: Number(priceForm.price) }
    }, te ? "మార్కెట్ ధర జోడించబడింది." : "Market price added.");
  };

  const addScheme = (event) => {
    event.preventDefault();
    runAction("/api/schemes", {
      method: "POST",
      body: schemeForm
    }, te ? "పథకం జోడించబడింది." : "Scheme added.");
    setSchemeForm(initialContentForm);
  };

  const addCrop = (event) => {
    event.preventDefault();
    runAction("/api/admin/crops", {
      method: "POST",
      body: cropForm
    }, te ? "పంట సమాచారం జోడించబడింది." : "Crop information added.");
    setCropForm(initialCropForm);
  };

  const createOfficer = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");
    try {
      await requestJson("/api/admin/officers", {
        method: "POST",
        body: officerForm
      });
      setOfficerForm(initialOfficerForm);
      setMessage(te
        ? "వ్యవసాయ అధికారి ఖాతా సృష్టించబడింది. అధికారి /officer/login ద్వారా ప్రవేశించవచ్చు."
        : "Officer account created. They can sign in at /officer/login.");
      await load();
    } catch (createError) {
      setError(createError.message);
    }
  };

  const tabs = [
    { key: "overview", label: te ? "సారాంశం" : "Overview", icon: LayoutDashboard },
    { key: "users", label: te ? "వినియోగదారులు" : "Users", icon: Users },
    { key: "products", label: te ? "ఉత్పత్తులు" : "Products", icon: Package },
    { key: "orders", label: te ? "ఆర్డర్లు" : "Orders", icon: ClipboardList },
    { key: "locations", label: te ? "ప్రాంతాలు" : "Locations", icon: MapPinned },
    { key: "content", label: te ? "వెబ్‌సైట్ సమాచారం" : "Site content", icon: FileText }
  ];

  return (
    <main className="admin-page" style={styles.page}>
      <div className="role-dashboard">
        <DashboardSidebar
          roleLabel={te ? "నిర్వాహకుడు" : "Administrator"}
          userName={user?.name}
          userEmail={user?.email}
          items={tabs}
          activeItem={tab}
          onSelect={setTab}
          onLogout={logout}
          logoutLabel={te ? "లాగ్అవుట్" : "Log out"}
        />
        <div className="role-dashboard-content">
          <header className="admin-header" style={styles.header}>
        <div>
          <span>{te ? "AgriConnect నిర్వాహకుడు" : "AGRICCONNECT ADMIN"}</span>
          <h1>{te ? "నిర్వాహక డ్యాష్‌బోర్డ్" : "Administrator Dashboard"}</h1>
        </div>
        <div style={styles.actions}>
          <div className="language-switch" role="group" aria-label="Choose language">
            <button
              type="button"
              className={!te ? "active" : ""}
              aria-pressed={!te}
              onClick={() => changeLanguage("en")}
            >
              EN
            </button>
            <button
              type="button"
              className={te ? "active" : ""}
              aria-pressed={te}
              onClick={() => changeLanguage("te")}
            >
              తెలుగు
            </button>
          </div>
          <button onClick={() => load()}>{te ? "రిఫ్రెష్" : "Refresh"}</button>
        </div>
      </header>
      {message && <p role="status" style={styles.success}>{message}</p>}
      {error && <p role="alert" style={styles.error}>{error}</p>}

      {tab === "overview" && (
        <section style={styles.grid}>
          {[
            ["Farmers", summary.farmers],
            ["Buyers", summary.buyers],
            ["Agriculture officers", summary.officers],
            ["Pending farmer/buyer approvals", summary.pendingAccounts],
            ["Products", summary.products],
            ["Orders", summary.orders],
            ["Active orders", summary.pendingOrders],
            ["Location entries", locations.length]
          ].map(([label, value]) => (
            <article className="admin-stat" style={styles.stat} key={label}><span>{label}</span><strong>{value ?? "—"}</strong></article>
          ))}
          <p style={styles.note}>
            {te
              ? "ఇక్కడి నుంచి ఖాతాలు, జాబితాలు, ఆర్డర్లు, ప్రాంతాలు మరియు మార్కెట్ సమాచారాన్ని నిర్వహించండి."
              : "Manage accounts, listings, orders, locations, and market information here. This is demo checkout; it does not move real money."}
          </p>
        </section>
      )}

      {tab === "users" && (
        <section className="admin-panel" style={styles.panel}>
          <h2>{te ? "ఖాతాల నిర్వహణ" : "Account management"}</h2>
          <form className="admin-panel" onSubmit={createOfficer} style={{ ...styles.panel, margin: "16px 0", background: "var(--agri-light-green)" }}>
            <h3>{te ? "వ్యవసాయ అధికారి ఖాతాను సృష్టించండి" : "Create agriculture officer account"}</h3>
            <div style={styles.form}>
              {[
                ["name", te ? "పేరు" : "Name"],
                ["email", te ? "ఈమెయిల్" : "Email"],
                ["phone", te ? "ఫోన్" : "Phone"],
                ["password", te ? "తాత్కాలిక పాస్‌వర్డ్ (కనీసం 12 అక్షరాలు)" : "Temporary password (12+ characters)"]
              ].map(([key, label]) => (
                <label style={styles.field} key={key}>
                  {label}
                  <input
                    required
                    type={key === "email" ? "email" : key === "password" ? "password" : "text"}
                    minLength={key === "password" ? 12 : undefined}
                    value={officerForm[key]}
                    onChange={(event) => setOfficerForm({ ...officerForm, [key]: event.target.value })}
                    style={{ minHeight: 40, padding: "8px 10px", border: "1px solid var(--agri-border)", borderRadius: 8 }}
                  />
                </label>
              ))}
              <button type="submit">{te ? "అధికారి ఖాతా సృష్టించండి" : "Create officer"}</button>
            </div>
            <p style={styles.note}>
              {te
                ? "వ్యవసాయ అధికారులు స్వయంగా నమోదు చేసుకోలేరు; ఈ ఖాతాను నిర్వాహకుడు సృష్టిస్తారు."
                : "Officer accounts cannot self-register; only an administrator can create them."}
            </p>
          </form>
          <div className="admin-table-wrap" style={styles.tableWrap}><table className="admin-table" style={styles.table}>
            <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Location</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>{users.filter((item) => item.role !== "admin").map((item) => (
              <tr key={item._id}>
                <td>{item.name}</td><td>{item.email}</td><td>{item.role}</td><td>{item.location}</td><td>{item.accountStatus}</td>
                <td>
                  {item.accountStatus === "pending" ? (
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                      <button onClick={() => runAction(`/api/admin/users/${item._id}/status`, {
                        method: "PATCH", body: { accountStatus: "active" }
                      }, te ? "ఖాతా ఆమోదించబడింది." : "Account approved.")}>
                        {te ? "ఆమోదించు" : "Approve"}
                      </button>
                      <button onClick={() => runAction(`/api/admin/users/${item._id}/status`, {
                        method: "PATCH", body: { accountStatus: "suspended" }
                      }, te ? "ఖాతా తిరస్కరించబడింది." : "Account rejected.")}>
                        {te ? "తిరస్కరించు" : "Reject"}
                      </button>
                    </div>
                  ) : (
                    <button onClick={() => runAction(`/api/admin/users/${item._id}/status`, {
                      method: "PATCH",
                      body: { accountStatus: item.accountStatus === "active" ? "suspended" : "active" }
                    }, te ? "ఖాతా స్థితి మార్చబడింది." : "Account status updated.")}>
                      {item.accountStatus === "active" ? (te ? "నిలిపివేయి" : "Suspend") : (te ? "తిరిగి ప్రారంభించు" : "Reactivate")}
                    </button>
                  )}
                </td>
              </tr>
            ))}</tbody>
          </table></div>
        </section>
      )}

      {tab === "products" && (
        <section className="admin-panel" style={styles.panel}>
          <h2>{te ? "ఉత్పత్తుల నిర్వహణ" : "Marketplace listing moderation"}</h2>
          <div className="admin-table-wrap" style={styles.tableWrap}><table className="admin-table" style={styles.table}>
            <thead><tr><th>Product</th><th>Farmer</th><th>Price</th><th>Stock</th><th>Review</th><th>Visible</th><th>Action</th></tr></thead>
            <tbody>{products.map((item) => (
              <tr key={item._id}><td>{item.name}</td><td>{item.seller?.name}</td><td>₹{item.price}/{item.unit}</td><td>{item.quantity}</td><td>{item.reviewStatus || "approved"}</td><td>{item.isActive ? "Yes" : "No"}</td>
                <td><button onClick={() => runAction(`/api/products/${item._id}`, {
                  method: "PATCH", body: { isActive: !item.isActive }
                }, te ? "జాబితా స్థితి మార్చబడింది." : "Listing visibility updated.")}>
                  {item.isActive ? (te ? "దాచు" : "Hide") : (te ? "చూపించు" : "Show")}
                </button></td></tr>
            ))}</tbody>
          </table></div>
        </section>
      )}

      {tab === "orders" && (
        <section className="admin-panel" style={styles.panel}>
          <h2>{te ? "ఆర్డర్ల నిర్వహణ" : "Order management"}</h2>
          <div className="admin-table-wrap" style={styles.tableWrap}><table className="admin-table" style={styles.table}>
            <thead><tr><th>Order</th><th>Buyer</th><th>Farmer</th><th>Product</th><th>Amount</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>{orders.map((item) => (
              <tr key={item._id}><td>{item._id.slice(-7)}</td><td>{item.buyer?.name}</td><td>{item.seller?.name}</td><td>{item.productName}</td><td>₹{item.totalAmount}</td><td>{item.orderStatus}</td>
                <td>{item.orderStatus !== "cancelled" && <button onClick={() => runAction(`/api/admin/orders/${item._id}/status`, {
                  method: "PATCH", body: { status: "cancelled" }
                }, te ? "ఆర్డర్ రద్దు చేయబడింది." : "Order cancelled and demo stock restored.")}>
                  {te ? "రద్దు" : "Cancel"}
                </button>}</td></tr>
            ))}</tbody>
          </table></div>
        </section>
      )}

      {tab === "locations" && (
        <section className="admin-panel" style={styles.panel}>
          <h2>{te ? "ప్రాంతాల డేటా" : "Location directory"}</h2>
          <p style={styles.note}>
            {te
              ? "ఇప్పటికే ఉన్న రికార్డులు అలాగే ఉంటాయి. ధృవీకరించిన LGD డేటాను దిగుమతి చేసే వరకు లేని ప్రాంతాలు ఖాళీగానే ఉంటాయి."
              : "Existing records are preserved. Missing locations stay empty until verified LGD data is imported; legacy records are not marked as official."}
          </p>
          <form onSubmit={addLocation} style={styles.form}>
            <label>Level
              <select className="agri-select" value={locationForm.level} onChange={(event) => {
                setManualVillage(false);
                setLocationForm({ ...locationForm, level: event.target.value, name: "" });
              }}>
                <option value="district">District</option><option value="subdistrict">Mandal / Taluk</option><option value="village">Village</option>
              </select>
            </label>
            <label>State
              <select className="agri-select" required value={locationForm.state} onChange={(event) => {
                setManualVillage(false);
                setLocationForm({
                  ...locationForm,
                  state: event.target.value,
                  stateLgdCode: event.target.selectedOptions[0]?.dataset.lgdCode || "",
                  district: "",
                  districtLgdCode: "",
                  subdistrict: "",
                  subdistrictLgdCode: "",
                  name: ""
                });
              }}>
                <option value="">Select state</option>
                {stateOptions.map((item) => <option key={item._id} value={item.state} data-lgd-code={item.lgdCode || ""}>
                  {te && item.nameTe ? item.nameTe : item.state}
                </option>)}
              </select>
            </label>
            {locationForm.level !== "district" && <label>District
              <select className="agri-select" required value={locationForm.district} onChange={(event) => {
                setManualVillage(false);
                setLocationForm({
                  ...locationForm,
                  district: event.target.value,
                  districtLgdCode: event.target.selectedOptions[0]?.dataset.lgdCode || "",
                  subdistrict: "",
                  subdistrictLgdCode: "",
                  name: ""
                });
              }}>
                <option value="">Select district</option>
                {districtOptions.map((item) => <option key={item._id} value={item.name} data-lgd-code={item.lgdCode || ""}>
                  {te && item.nameTe ? item.nameTe : item.name}
                </option>)}
              </select>
            </label>}
            {locationForm.level === "village" && <label>Mandal / Taluk
              <select className="agri-select" required disabled={!locationForm.district} value={locationForm.subdistrict} onChange={(event) => {
                setManualVillage(false);
                setLocationForm({
                  ...locationForm,
                  subdistrict: event.target.value,
                  subdistrictLgdCode: event.target.selectedOptions[0]?.dataset.lgdCode || "",
                  name: ""
                });
              }}>
                <option value="">Select mandal / taluk</option>
                {subdistrictOptions.map((item) => <option key={item._id} value={item.name} data-lgd-code={item.lgdCode || ""}>
                  {te && item.nameTe ? item.nameTe : item.name}
                </option>)}
              </select>
            </label>}
            {locationForm.level === "village" ? (
              <>
                <label>Village
                  <select
                    className="agri-select"
                    required
                    disabled={!locationForm.subdistrict || villageLoading}
                    value={manualVillage ? "__manual__" : locationForm.name}
                    onChange={(event) => {
                      const value = event.target.value;
                      setManualVillage(value === "__manual__");
                      setLocationForm({
                        ...locationForm,
                        name: value === "__manual__" ? "" : value
                      });
                    }}
                  >
                    <option value="">
                      {villageLoading
                        ? "Loading villages..."
                        : locationForm.subdistrict
                          ? villageOptions.length
                            ? "Select village"
                            : "No villages listed for this mandal"
                          : "Select a mandal first"}
                    </option>
                    {villageOptions.map((item) => (
                      <option key={item._id} value={item.name}>
                        {te && item.nameTe ? item.nameTe : item.name}
                      </option>
                    ))}
                    <option value="__manual__">Village not listed? Enter manually</option>
                  </select>
                </label>
                {manualVillage && (
                  <label>New village name
                    <input
                      required
                      value={locationForm.name}
                      onChange={(event) => setLocationForm({
                        ...locationForm,
                        name: event.target.value
                      })}
                    />
                  </label>
                )}
              </>
            ) : (
              <label>{locationForm.level === "district" ? "District name" : "Mandal / Taluk name"}
                <input required value={locationForm.name} onChange={(event) => setLocationForm({ ...locationForm, name: event.target.value })} />
              </label>
            )}
            <button type="submit">{te ? "ప్రాంతం జోడించండి" : "Add location"}</button>
          </form>
          <label style={{ display: "block", margin: "18px 0" }}>
            {te ? "స్థానాల / LGD JSON డేటాను దిగుమతి చేయండి" : "Import location / LGD JSON data"}
            <input type="file" accept=".json,application/json" onChange={importLocations} />
          </label>
          <p>{locations.length} {te ? "ప్రాంత నమోదులు" : "location records"} (first 1,000 shown)</p>
          <div className="admin-table-wrap" style={styles.tableWrap}><table className="admin-table" style={styles.table}>
            <thead><tr><th>Level</th><th>Name</th><th>LGD code</th><th>State</th><th>District</th><th>Subdistrict</th><th>Source</th><th></th></tr></thead>
            <tbody>{locations.map((item) => (
              <tr key={item._id}>
                <td>{item.level}</td>
                <td>{te && item.nameTe ? item.nameTe : item.name}</td>
                <td>{item.lgdCode || "—"}</td>
                <td>{displayLocation(item.state, "state", item)}</td>
                <td>{displayLocation(item.district, "district", item)}</td>
                <td>{displayLocation(item.subdistrict, "subdistrict", item)}</td>
                <td>{item.source || (te ? "పాత / ధృవీకరించని" : "legacy / unverified")}</td>
                <td><button onClick={() => runAction(`/api/admin/locations/${item._id}`, { method: "DELETE" }, "Location removed.")}>{te ? "తొలగించు" : "Delete"}</button></td></tr>
            ))}</tbody>
          </table></div>
        </section>
      )}

      {tab === "content" && (
        <section className="admin-content-grid" style={styles.contentGrid}>
          <form className="admin-panel" style={styles.panel} onSubmit={addCrop}>
            <h2>{te ? "పంట సమాచారాన్ని జోడించండి" : "Add crop information"}</h2>
            {[
              ["cropName", "Crop name"], ["soilType", "Soil type"], ["season", "Season"], ["description", "Description"]
            ].map(([key, label]) => <label style={styles.field} key={key}>{label}
              <input required={key !== "description"} value={cropForm[key]} onChange={(event) => setCropForm({ ...cropForm, [key]: event.target.value })} />
            </label>)}
            <button type="submit">{te ? "పంట జోడించండి" : "Add crop"}</button>
          </form>
          <form className="admin-panel" style={styles.panel} onSubmit={addPrice}>
            <h2>{te ? "మార్కెట్ ధర జోడించండి" : "Add market price"}</h2>
            {[
              ["cropName", "Crop"], ["marketName", "Market"], ["price", "Price ₹"], ["unit", "Unit"]
            ].map(([key, label]) => <label style={styles.field} key={key}>{label}
              <input required type={key === "price" ? "number" : "text"} min={key === "price" ? "0" : undefined} value={priceForm[key]} onChange={(event) => setPriceForm({ ...priceForm, [key]: event.target.value })} />
            </label>)}
            <button type="submit">{te ? "ధర జోడించండి" : "Add price"}</button>
          </form>
          <form className="admin-panel" style={styles.panel} onSubmit={addScheme}>
            <h2>{te ? "ప్రభుత్వ పథకం జోడించండి" : "Add government scheme"}</h2>
            {[
              ["schemeName", "Scheme name"], ["description", "Description"], ["eligibility", "Eligibility"], ["benefits", "Benefits"], ["applicationLink", "Application URL"]
            ].map(([key, label]) => <label style={styles.field} key={key}>{label}
              <input required={key === "schemeName"} value={schemeForm[key]} onChange={(event) => setSchemeForm({ ...schemeForm, [key]: event.target.value })} />
            </label>)}
            <button type="submit">{te ? "పథకం జోడించండి" : "Add scheme"}</button>
          </form>
          <section className="admin-panel" style={styles.panel}>
            <h2>{te ? "పంటల సమాచారం" : "Crop information"}</h2>
            {content.crops.map((item) => <p key={item._id}>{item.cropName} · {item.season} <button onClick={() => runAction(`/api/admin/crops/${item._id}`, { method: "DELETE" }, "Crop information removed.")}>{te ? "తొలగించు" : "Delete"}</button></p>)}
          </section>
          <section className="admin-panel" style={styles.panel}>
            <h2>{te ? "పథకాలు" : "Schemes"}</h2>
            {content.schemes.map((item) => <p key={item._id}>{item.schemeName} <button onClick={() => runAction(`/api/schemes/${item._id}`, { method: "DELETE" }, "Scheme removed.")}>{te ? "తొలగించు" : "Delete"}</button></p>)}
          </section>
          <section className="admin-panel" style={styles.panel}>
            <h2>{te ? "మార్కెట్ ధరలు" : "Market prices"}</h2>
            {content.marketPrices.map((item) => <p key={item._id}>{item.cropName} · {item.marketName} · ₹{item.price} <button onClick={() => runAction(`/api/market/${item._id}`, { method: "DELETE" }, "Market price removed.")}>{te ? "తొలగించు" : "Delete"}</button></p>)}
          </section>
        </section>
      )}
        </div>
      </div>
    </main>
  );
}

const styles = {
  page: { maxWidth: 1320, margin: "0 auto", padding: "28px 20px", color: "var(--agri-ink)" },
  header: { display: "flex", justifyContent: "space-between", gap: 20, alignItems: "center", flexWrap: "wrap" },
  actions: { display: "flex", gap: 8 },
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: 14 },
  stat: { padding: 20, borderRadius: 12, background: "var(--agri-white)", border: "1px solid var(--agri-border)", display: "grid", gap: 8 },
  panel: { padding: 20, border: "1px solid var(--agri-border)", borderRadius: 12, background: "var(--agri-white)", marginBottom: 16 },
  tableWrap: { overflowX: "auto" },
  table: { width: "100%", borderCollapse: "collapse", textAlign: "left" },
  form: { display: "flex", flexWrap: "wrap", alignItems: "end", gap: 12 },
  field: { display: "grid", gap: 6, margin: "12px 0" },
  contentGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(300px,1fr))", gap: 16 },
  note: { gridColumn: "1/-1", color: "var(--agri-muted)" },
  success: { color: "var(--agri-primary)" },
  error: { color: "#9b2525" }
};

export default AdminDashboard;
