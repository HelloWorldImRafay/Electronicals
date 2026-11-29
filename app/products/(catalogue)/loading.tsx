import { ViewTransition } from 'react';

export default function Loading() {
  return <ViewTransition exit="page-out"><div className="shell inner-page skeleton-page" role="status" aria-label="Loading products">
    <div className="skeleton skeleton-title" />
    <div className="skeleton skeleton-bar" />
    <div className="product-grid">{[0, 1, 2].map((item) => <div key={item} className="skeleton skeleton-card" />)}</div>
  </div></ViewTransition>;
}
