import React, { useEffect, useState } from "react";

function ProductImage({ src, alt, className = "", fallbackLabel = "Photo unavailable", loading = "lazy" }) {
  const [failed, setFailed] = useState(!src);

  useEffect(() => {
    setFailed(!src);
  }, [src]);

  if (!src || failed) {
    return (
      <div
        className={`product-image-fallback ${className}`.trim()}
        role="img"
        aria-label={`${alt}: ${fallbackLabel}`}
      >
        <small>{fallbackLabel}</small>
      </div>
    );
  }

  return (
    <img
      className={className}
      src={src}
      alt={alt}
      loading={loading}
      onError={() => setFailed(true)}
    />
  );
}

export default ProductImage;
