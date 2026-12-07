
import React, { useState } from "react";
import "./DiseaseDetection.css";

function DiseaseDetection() {
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const handleImage = (e) => {
    const file = e.target.files?.[0];

    setResult(null);
    setError("");

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please upload a valid image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5 MB.");
      return;
    }

    setImage(file);

    const reader = new FileReader();

    reader.onloadend = () => {
      setPreview(reader.result);
    };

    reader.readAsDataURL(file);
  };

  const detectDisease = async () => {
    if (!image) {
      setError("Please upload a crop leaf image first.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    // Temporary UI demonstration.
    // Connect a trained disease detection API here.
    setTimeout(() => {
      setResult({
        disease: "Demo Analysis – No Diagnosis",
        confidence: null,
        description:
          "This is a frontend demonstration. No actual disease analysis has been performed.",
        actions: [
          "Consult a local agricultural officer.",
          "Check the crop for visible symptoms.",
          "Avoid applying pesticides without proper identification.",
          "Use a clear image and connect the trained ML model for analysis.",
        ],
      });

      setLoading(false);
    }, 1000);
  };

  return (
    <div className="disease-page">
      <header className="disease-header">
        <h1>🌿 Crop Disease Detection</h1>
        <p>Upload a crop leaf image for disease analysis.</p>
      </header>

      <div className="disease-layout">
        <section className="disease-card">
          <h2>Upload Leaf Image</h2>

          <label className="upload-area">
            {preview ? (
              <img src={preview} alt="Uploaded crop leaf preview" />
            ) : (
              <>
                <span className="upload-icon">📷</span>
                <h3>Upload Crop Leaf Photo</h3>
                <p>Click here to select an image</p>
                <small>JPG, PNG – Maximum 5 MB</small>
              </>
            )}

            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImage}
              hidden
            />
          </label>

          {error && <p className="disease-error">{error}</p>}

          <button
            className="detect-button"
            onClick={detectDisease}
            disabled={loading || !image}
          >
            {loading ? "Analyzing..." : "Analyze Crop Image"}
          </button>
        </section>

        <section className="disease-card">
          <h2>Detection Results</h2>

          {!result && !loading && (
            <div className="disease-empty">
              <span>🔬</span>
              <p>Upload an image to see analysis results.</p>
            </div>
          )}

          {loading && (
            <div className="disease-empty">
              <p>Processing image...</p>
            </div>
          )}

          {result && (
            <div className="disease-result">
              <h3>{result.disease}</h3>

              <p>{result.description}</p>

              <h4>Suggested Actions</h4>

              <ul>
                {result.actions.map((action, index) => (
                  <li key={index}>{action}</li>
                ))}
              </ul>

              <p className="demo-warning">
                Demo only – this is not a disease diagnosis.
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default DiseaseDetection;
