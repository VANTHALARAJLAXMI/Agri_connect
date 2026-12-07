import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Sprout,
  User,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  Tractor
} from "lucide-react";

import { useLanguage } from "../context/LanguageContext";
import { getJson, requestJson, saveSession } from "../services/api";
import "../styles/Register.css";

const getLocationUrl = (level, formData, page) => {
  const query = new URLSearchParams({ level });
  if (level !== "state") {
    if (formData.state) query.set("state", formData.state);
    if (formData.stateLgdCode) query.set("stateCode", formData.stateLgdCode);
  }
  if (level === "subdistrict" || level === "village") {
    if (formData.district) query.set("district", formData.district);
    if (formData.districtLgdCode) query.set("districtCode", formData.districtLgdCode);
  }
  if (level === "village") {
    if (formData.subdistrict) query.set("subdistrict", formData.subdistrict);
    if (formData.subdistrictLgdCode) query.set("subdistrictCode", formData.subdistrictLgdCode);
    query.set("page", String(page || 1));
  }
  return `/api/locations?${query.toString()}`;
};

function Register() {
  const navigate = useNavigate();
  const { language, changeLanguage } = useLanguage();
  const te = language === "te";

  const [showPassword, setShowPassword] = useState(false);

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    role: "farmer",
    state: "",
    stateLgdCode: "",
    district: "",
    districtLgdCode: "",
    subdistrict: "",
    subdistrictLgdCode: "",
    village: "",
    villageLgdCode: "",
    password: "",
    confirmPassword: ""
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [locations, setLocations] = useState({
    states: [],
    districts: [],
    subdistricts: [],
    villages: []
  });
  const [locationError, setLocationError] = useState("");
  const [locationLoading, setLocationLoading] = useState({
    states: true,
    districts: false,
    subdistricts: false,
    villages: false
  });
  const [villagePage, setVillagePage] = useState(1);
  const [hasMoreVillages, setHasMoreVillages] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const hierarchyKey = [
    formData.state,
    formData.stateLgdCode,
    formData.district,
    formData.districtLgdCode,
    formData.subdistrict,
    formData.subdistrictLgdCode
  ].join("|");
  const hierarchyKeyRef = useRef(hierarchyKey);
  hierarchyKeyRef.current = hierarchyKey;

  useEffect(() => {
    let active = true;
    setLocationLoading((current) => ({ ...current, states: true }));
    getJson("/api/locations?level=state")
      .then(({ locations: rows }) => {
        if (active) setLocations((current) => ({ ...current, states: rows }));
      })
      .catch((loadError) => {
        if (active) setLocationError(loadError.message);
      })
      .finally(() => {
        if (active) setLocationLoading((current) => ({ ...current, states: false }));
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!formData.state) {
      setLocations((current) => ({ ...current, districts: [] }));
      setLocationLoading((current) => ({ ...current, districts: false }));
      return undefined;
    }

    let active = true;
    setLocationError("");
    setLocationLoading((current) => ({ ...current, districts: true }));
    getJson(getLocationUrl("district", {
      state: formData.state,
      stateLgdCode: formData.stateLgdCode
    }))
      .then(({ locations: rows }) => {
        if (active) setLocations((current) => ({ ...current, districts: rows }));
      })
      .catch((loadError) => {
        if (active) setLocationError(loadError.message);
      })
      .finally(() => {
        if (active) setLocationLoading((current) => ({ ...current, districts: false }));
      });
    return () => { active = false; };
  }, [formData.state, formData.stateLgdCode]);

  useEffect(() => {
    if (!formData.state || !formData.district) {
      setLocations((current) => ({ ...current, subdistricts: [] }));
      setLocationLoading((current) => ({ ...current, subdistricts: false }));
      return undefined;
    }

    let active = true;
    setLocationError("");
    setLocationLoading((current) => ({ ...current, subdistricts: true }));
    getJson(getLocationUrl("subdistrict", {
      state: formData.state,
      stateLgdCode: formData.stateLgdCode,
      district: formData.district,
      districtLgdCode: formData.districtLgdCode
    }))
      .then(({ locations: rows }) => {
        if (active) setLocations((current) => ({ ...current, subdistricts: rows }));
      })
      .catch((loadError) => {
        if (active) setLocationError(loadError.message);
      })
      .finally(() => {
        if (active) setLocationLoading((current) => ({ ...current, subdistricts: false }));
      });
    return () => { active = false; };
  }, [
    formData.state,
    formData.stateLgdCode,
    formData.district,
    formData.districtLgdCode
  ]);

  useEffect(() => {
    if (!formData.state || !formData.district || !formData.subdistrict) {
      setLocations((current) => ({ ...current, villages: [] }));
      setVillagePage(1);
      setHasMoreVillages(false);
      setLocationLoading((current) => ({ ...current, villages: false }));
      return undefined;
    }

    let active = true;
    setLocationError("");
    setLocationLoading((current) => ({ ...current, villages: true }));
    setVillagePage(1);
    setHasMoreVillages(false);
    getJson(getLocationUrl("village", {
      state: formData.state,
      stateLgdCode: formData.stateLgdCode,
      district: formData.district,
      districtLgdCode: formData.districtLgdCode,
      subdistrict: formData.subdistrict,
      subdistrictLgdCode: formData.subdistrictLgdCode
    }, 1))
      .then(({ locations: rows, page = 1, hasMore = false }) => {
        if (!active) return;
        setLocations((current) => ({ ...current, villages: rows }));
        setVillagePage(page);
        setHasMoreVillages(hasMore);
      })
      .catch((loadError) => {
        if (active) setLocationError(loadError.message);
      })
      .finally(() => {
        if (active) setLocationLoading((current) => ({ ...current, villages: false }));
      });
    return () => { active = false; };
  }, [
    formData.state,
    formData.stateLgdCode,
    formData.district,
    formData.districtLgdCode,
    formData.subdistrict,
    formData.subdistrictLgdCode
  ]);

  const loadMoreVillages = async () => {
    const nextPage = villagePage + 1;
    const requestHierarchy = hierarchyKeyRef.current;
    setLocationError("");
    setLocationLoading((current) => ({ ...current, villages: true }));
    try {
      const result = await getJson(getLocationUrl("village", formData, nextPage));
      if (hierarchyKeyRef.current !== requestHierarchy) return;
      setLocations((current) => ({
        ...current,
        villages: [
          ...current.villages,
          ...result.locations.filter((item) =>
            !current.villages.some((existing) => existing._id === item._id)
          )
        ]
      }));
      setVillagePage(result.page || nextPage);
      setHasMoreVillages(result.hasMore === true);
    } catch (loadError) {
      if (hierarchyKeyRef.current === requestHierarchy) {
        setLocationError(loadError.message);
      }
    } finally {
      if (hierarchyKeyRef.current === requestHierarchy) {
        setLocationLoading((current) => ({ ...current, villages: false }));
      }
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    const code = e.target.selectedOptions?.[0]?.dataset?.lgdCode || "";
    setSuccess("");
    setFormData((current) => {
      const next = { ...current, [name]: value };
      if (["state", "district", "subdistrict", "village"].includes(name)) {
        next[`${name}LgdCode`] = code;
      }
      if (name === "state") {
        next.district = "";
        next.districtLgdCode = "";
        next.subdistrict = "";
        next.subdistrictLgdCode = "";
        next.village = "";
        next.villageLgdCode = "";
        setLocations((current) => ({
          ...current,
          districts: [],
          subdistricts: [],
          villages: []
        }));
      } else if (name === "district") {
        next.subdistrict = "";
        next.subdistrictLgdCode = "";
        next.village = "";
        next.villageLgdCode = "";
        setLocations((current) => ({
          ...current,
          subdistricts: [],
          villages: []
        }));
      } else if (name === "subdistrict") {
        next.village = "";
        next.villageLgdCode = "";
        setLocations((current) => ({ ...current, villages: [] }));
      }
      return next;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);

    if (formData.password.length < 8) {
      setError(
        te
          ? "పాస్‌వర్డ్‌లో కనీసం 8 అక్షరాలు ఉండాలి."
          : "Password must contain at least 8 characters."
      );
      setSubmitting(false);
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError(
        te
          ? "పాస్‌వర్డ్‌లు సరిపోలడం లేదు."
          : "Passwords do not match."
      );
      setSubmitting(false);
      return;
    }

    try {
      const result = await requestJson("/api/auth/register", {
        method: "POST",
        body: {
          name: formData.fullName,
          email: formData.email,
          phone: formData.phone,
          password: formData.password,
          role: formData.role,
          locationDetails: {
            state: formData.state,
            stateLgdCode: formData.stateLgdCode,
            district: formData.district,
            districtLgdCode: formData.districtLgdCode,
            subdistrict: formData.subdistrict,
            subdistrictLgdCode: formData.subdistrictLgdCode,
            village: formData.village,
            villageLgdCode: formData.villageLgdCode
          }
        }
      });
      if (!result.token) {
        setSuccess(te
          ? "మీ ఖాతా నమోదు చేయబడింది. నిర్వాహక ఆమోదం తర్వాత లాగిన్ చేయండి."
          : result.message);
        setFormData((current) => ({ ...current, password: "", confirmPassword: "" }));
        return;
      }
      saveSession(result.user);
      navigate(result.user.role === "buyer" ? "/buyer" : "/dashboard");
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="register-page">

      <div className="register-left">

        <div className="register-brand">
          <Sprout size={32} />
          <span>AgriConnect</span>
        </div>

        <div className="register-welcome">

          <span className="register-tag">
            <Tractor size={17} />
            {te ? "రైతుల సమాజంలో చేరండి" : "JOIN OUR FARMER COMMUNITY"}
          </span>

          <h1>
            {te ? "మీ భవిష్యత్తును" : "Grow Your Future"}
            <br />
            {te ? "అభివృద్ధి చేయండి" : "With"}{" "}
            <span>AgriConnect.</span>
          </h1>

          <p>
            {te
              ? "కొనుగోలుదారులతో అనుసంధానం అవ్వండి, వ్యవసాయ అవకాశాలను అన్వేషించండి మరియు సాంకేతికతతో మీ వ్యవసాయ వ్యాపారాన్ని అభివృద్ధి చేసుకోండి."
              : "Connect with buyers, explore agricultural opportunities and grow your farming business with technology."}
          </p>

          <div className="register-benefits">
            <div>
              ✓ {te ? "కొనుగోలుదారులతో నేరుగా అనుసంధానం" : "Connect directly with buyers"}
            </div>

            <div>
              ✓ {te ? "వ్యవసాయ ఉత్పత్తులను అన్వేషించండి" : "Explore agricultural products"}
            </div>

            <div>
              ✓ {te ? "వ్యవసాయ సమాచారాన్ని పొందండి" : "Access farming information"}
            </div>
          </div>

        </div>

        <div className="register-left-footer">
          {te
            ? "రైతులకు సాధికారత. కలిసి అభివృద్ధి చెందుదాం."
            : "Empowering Farmers. Growing Together."}
        </div>

      </div>

      <div className="register-right">

        <div className="register-form-container">

          <div style={{
            display: "flex",
            justifyContent: "flex-end",
            marginBottom: "18px"
          }}>
            <div className="language-switch">
              <button
                type="button"
                className={language === "en" ? "active" : ""}
                onClick={() => changeLanguage("en")}
              >
                EN
              </button>

              <button
                type="button"
                className={language === "te" ? "active" : ""}
                onClick={() => changeLanguage("te")}
              >
                తెలుగు
              </button>
            </div>
          </div>

          <div className="register-heading">

            <div className="register-mobile-logo">
              <Sprout /> AgriConnect
            </div>

            <span>
              {te ? "మీ ఖాతాను సృష్టించండి" : "CREATE YOUR ACCOUNT"}
            </span>

            <h2>
              {te ? "AgriConnect లో చేరండి" : "Join AgriConnect"}
            </h2>

            <p>
              {te
                ? "ప్రారంభించడానికి మీ రైతు ఖాతాను సృష్టించండి."
                : "Create your farmer account to get started."}
            </p>

          </div>

          <form onSubmit={handleSubmit}>

            <div className="register-input-group">
              <label>{te ? "ఖాతా రకం" : "Account Type"}</label>
              <select className="agri-select" name="role" value={formData.role} onChange={handleChange}>
                <option value="farmer">{te ? "రైతు" : "Farmer"}</option>
                <option value="buyer">{te ? "కొనుగోలుదారు" : "Buyer"}</option>
              </select>
            </div>

            <div className="register-input-group">
              <label>{te ? "పూర్తి పేరు" : "Full Name"}</label>

              <div className="register-input">
                <User />

                <input
                  type="text"
                  name="fullName"
                  placeholder={te ? "మీ పూర్తి పేరు నమోదు చేయండి" : "Enter your full name"}
                  value={formData.fullName}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="register-input-group">
              <label>{te ? "ఈమెయిల్ చిరునామా" : "Email Address"}</label>

              <div className="register-input">
                <Mail />

                <input
                  type="email"
                  name="email"
                  placeholder={te ? "మీ ఈమెయిల్ నమోదు చేయండి" : "Enter your email"}
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="register-input-group">
              <label>{te ? "మొబైల్ నంబర్" : "Mobile Number"}</label>

              <div className="register-input">
                <Phone />

                <input
                  type="tel"
                  name="phone"
                  placeholder={te ? "10 అంకెల మొబైల్ నంబర్ నమోదు చేయండి" : "Enter mobile number"}
                  pattern="[0-9]{10}"
                  maxLength="10"
                  value={formData.phone}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="register-input-group">
              <label>{te ? "రాష్ట్రం" : "State"}</label>
              <select className="agri-select" name="state" value={formData.state} onChange={handleChange} required disabled={locationLoading.states} aria-busy={locationLoading.states}>
                <option value="">{locationLoading.states
                  ? (te ? "రాష్ట్రాలను లోడ్ చేస్తోంది..." : "Loading states...")
                  : locations.states.length
                    ? (te ? "రాష్ట్రాన్ని ఎంచుకోండి" : "Select state")
                    : (te ? "రాష్ట్ర సమాచారం అందుబాటులో లేదు" : "No state records available")}</option>
                {locations.states.map((item) => <option key={item._id} value={item.name} data-lgd-code={item.lgdCode || ""}>
                  {te && item.nameTe ? item.nameTe : item.name}
                </option>)}
              </select>
            </div>

            <div className="register-input-group">
              <label>{te ? "జిల్లా" : "District"}</label>
              <select className="agri-select" name="district" value={formData.district} onChange={handleChange} required disabled={!formData.state || locationLoading.districts} aria-busy={locationLoading.districts}>
                <option value="">{locationLoading.districts
                  ? (te ? "జిల్లాలను లోడ్ చేస్తోంది..." : "Loading districts...")
                  : !formData.state
                    ? (te ? "ముందుగా రాష్ట్రాన్ని ఎంచుకోండి" : "Select a state first")
                    : locations.districts.length
                      ? (te ? "జిల్లాను ఎంచుకోండి" : "Select district")
                      : (te ? "జిల్లా సమాచారం అందుబాటులో లేదు" : "No districts available")}</option>
                {locations.districts.map((item) => <option key={item._id} value={item.name} data-lgd-code={item.lgdCode || ""}>
                  {te && item.nameTe ? item.nameTe : item.name}
                </option>)}
              </select>
            </div>

            <div className="register-input-group">
              <label>{te ? "మండలం / తాలూకా" : "Mandal / Taluk"}</label>
              <select className="agri-select" name="subdistrict" value={formData.subdistrict} onChange={handleChange} required disabled={!formData.district || locationLoading.subdistricts} aria-busy={locationLoading.subdistricts}>
                <option value="">{locationLoading.subdistricts
                  ? (te ? "మండలాలను లోడ్ చేస్తోంది..." : "Loading mandals / taluks...")
                  : !formData.district
                    ? (te ? "ముందుగా జిల్లాను ఎంచుకోండి" : "Select a district first")
                    : locations.subdistricts.length
                      ? (te ? "మండలాన్ని ఎంచుకోండి" : "Select mandal / taluk")
                      : (te ? "మండల సమాచారం అందుబాటులో లేదు" : "No mandals / taluks available")}</option>
                {locations.subdistricts.map((item) => <option key={item._id} value={item.name} data-lgd-code={item.lgdCode || ""}>
                  {te && item.nameTe ? item.nameTe : item.name}
                </option>)}
              </select>
            </div>

            <div className="register-input-group">
              <label>{te ? "గ్రామం" : "Village"}</label>
              <select className="agri-select" name="village" value={formData.village} onChange={handleChange} required disabled={!formData.subdistrict || locationLoading.villages} aria-busy={locationLoading.villages}>
                <option value="">{locationLoading.villages
                  ? (te ? "గ్రామాలను లోడ్ చేస్తోంది..." : "Loading villages...")
                  : !formData.subdistrict
                    ? (te ? "ముందుగా మండలాన్ని ఎంచుకోండి" : "Select a mandal / taluk first")
                    : locations.villages.length
                      ? (te ? "గ్రామాన్ని ఎంచుకోండి" : "Select village")
                      : (te ? "గ్రామ సమాచారం అందుబాటులో లేదు" : "No villages available")}</option>
                {locations.villages.map((item) => <option key={item._id} value={item.name} data-lgd-code={item.lgdCode || ""}>
                  {te && item.nameTe ? item.nameTe : item.name}
                </option>)}
              </select>
              {hasMoreVillages && (
                <button type="button" onClick={loadMoreVillages} disabled={locationLoading.villages}>
                  {locationLoading.villages
                    ? (te ? "లోడ్ చేస్తోంది..." : "Loading...")
                    : (te ? "మరిన్ని గ్రామాలు చూపండి" : "Load more villages")}
                </button>
              )}
            </div>

            <div className="register-input-group">
              <label>{te ? "పాస్‌వర్డ్" : "Password"}</label>

              <div className="register-input">
                <Lock />

                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder={te ? "పాస్‌వర్డ్ సృష్టించండి" : "Create password"}
                  value={formData.password}
                  onChange={handleChange}
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff /> : <Eye />}
                </button>
              </div>
            </div>

            <div className="register-input-group">
              <label>{te ? "పాస్‌వర్డ్‌ను నిర్ధారించండి" : "Confirm Password"}</label>

              <div className="register-input">
                <Lock />

                <input
                  type="password"
                  name="confirmPassword"
                  placeholder={te ? "మీ పాస్‌వర్డ్‌ను మళ్లీ నమోదు చేయండి" : "Confirm your password"}
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            {error && (
              <div className="register-error">
                {error}
              </div>
            )}
            {success && (
              <div className="register-success" role="status">
                {success}
              </div>
            )}
            {locationError && (
              <div className="register-error" role="alert">
                {te ? "ప్రాంతాల జాబితాను లోడ్ చేయలేకపోయాము:" : "Could not load locations:"} {locationError}
              </div>
            )}

            <button type="submit" className="register-submit" disabled={submitting}>
              {submitting
                ? (te ? "నమోదు చేస్తోంది..." : "Creating account...")
                : (te ? "ఖాతాను సృష్టించండి" : "Create Account")}
              <ArrowRight size={18} />
            </button>

            <p className="register-login-link">
              {te ? "ఇప్పటికే ఖాతా ఉందా?" : "Already have an account?"}{" "}
              <Link to="/login">
                {te ? "లాగిన్" : "Login"}
              </Link>
            </p>

          </form>

        </div>

      </div>

    </div>
  );
}

export default Register;