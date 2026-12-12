import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import ProductCard from "../components/ProductCard";
import { Empty } from "../components/ui";

export default function Wishlist() {
  const items = useSelector((s) => s.wishlist.items);
  return (
    <div className="container-x py-10">
      <h1 className="text-4xl font-bold">Saved for later</h1>
      <div className="mt-8">
        {items.length ? (
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4">{items.map((p) => <ProductCard key={p._id} product={p} />)}</div>
        ) : <Empty title="Nothing saved yet" hint="Tap the heart on any product to keep it here." action={<Link to="/shop" className="btn-primary">Browse the shop</Link>} />}
      </div>
    </div>
  );
}
