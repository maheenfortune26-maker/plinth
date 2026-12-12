import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="container-x py-28 text-center">
      <h1 className="text-5xl font-bold">That page isn't here</h1>
      <p className="mt-3 text-stone-500">The link may be old, or the item may have sold out and been removed.</p>
      <Link to="/shop" className="btn-primary mt-8">Browse the shop</Link>
    </div>
  );
}
