import { Link, useNavigate, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { MessageCircle } from "lucide-react";
import toast from "react-hot-toast";
import useFetch from "../app/useFetch";
import http, { errMsg } from "../api/http";
import ProductCard from "../components/ProductCard";
import { Avatar, Empty, PageLoader, Stars } from "../components/ui";
import { date } from "../app/format";

export default function ShopPage() {
  const { id } = useParams();
  const info = useFetch(`/shops/${id}`);
  const items = useFetch("/products", { shop: id, limit: 48 });
  const user = useSelector((s) => s.auth.user);
  const nav = useNavigate();

  if (info.loading) return <PageLoader />;
  if (info.error) return <div className="container-x py-24 text-center"><h1 className="text-3xl font-bold">Shop not found</h1><Link to="/makers" className="btn-primary mt-6">All makers</Link></div>;
  const { shop, stats } = info.data;

  const message = async () => {
    if (!user) return nav("/login", { state: { from: `/makers/${id}` } });
    try {
      const { data } = await http.post("/chat/conversations", { shopId: id });
      nav("/inbox", { state: { open: data.conversation._id } });
    } catch (e) { toast.error(errMsg(e)); }
  };

  return (
    <div className="container-x py-10">
      <div className="flex flex-wrap items-center gap-6 border-b border-stone-200 pb-8">
        <Avatar src={shop.avatar?.url} name={shop.name} size={88} />
        <div className="min-w-0 flex-1">
          <h1 className="text-4xl font-bold">{shop.name}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-stone-500">
            <Stars value={stats.rating} count={stats.reviews} />
            <span>{stats.products} products</span>
            <span>On Plinth since {date(shop.createdAt)}</span>
          </div>
          {shop.description && <p className="mt-3 max-w-2xl text-stone-700">{shop.description}</p>}
        </div>
        <button className="btn-outline" onClick={message}><MessageCircle size={16} />Message shop</button>
      </div>
      <div className="mt-10">
        {items.loading ? <PageLoader /> : items.data?.products?.length ? (
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4">{items.data.products.map((p) => <ProductCard key={p._id} product={{ ...p, shop }} />)}</div>
        ) : <Empty title="Nothing listed yet" hint="This maker hasn't added any products." />}
      </div>
    </div>
  );
}
