export function StoreSkeleton() {
  return (
    <div className="shell inner-page skeleton-page" role="status" aria-label="Loading page">
      <div aria-hidden="true">
        <div className="skeleton skeleton-title" />
        <div className="skeleton skeleton-description" />
        <div className="skeleton skeleton-bar" />
        <div className="product-grid">
          {[0, 1, 2].map((item) => (
            <div className="skeleton-product" key={item}>
              <div className="skeleton skeleton-card" />
              <div className="skeleton skeleton-name" />
              <div className="skeleton skeleton-price" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
