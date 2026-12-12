import { Link } from "react-router-dom";
import useFetch from "../app/useFetch";
import ProductCard from "../components/ProductCard";
import { Empty, PageLoader, Avatar } from "../components/ui";
import { CATEGORIES, date, money } from "../app/format";

export default function Home() {
  const latest = useFetch("/products", { limit: 8, sort: "newest" });
  const popular = useFetch("/products", { limit: 4, sort: "popular" });
  const events = useFetch("/events");
  const shops = useFetch("/shops");
  const hero = latest.data?.products?.slice(0, 4) || [];

  return (
    <>
      <section className="container-x grid gap-10 pb-16 pt-12 md:grid-cols-12 md:pt-20">
        <div className="md:col-span-6 md:pr-8">
          <h1 className="text-[2.6rem] font-bold leading-[1.05] sm:text-6xl">Made by hand. Sold by the person who made it.</h1>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-stone-700">Ceramics, textiles, prints and small-batch goods from independent makers, shipped straight from their studios.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/shop" className="btn-primary px-6 py-3">Shop new arrivals</Link>
            <Link to="/sell" className="btn-outline px-6 py-3">Open your shop</Link>
          </div>
        </div>
        <div className="md:col-span-6">
          <div className="grid grid-cols-2 gap-3">
            {[0, 1, 2, 3].map((i) => {
              const p = hero[i];
              const tall = i % 3 === 0;
              return (
                <Link key={i} to={p ? `/product/${p._id}` : "/shop"} className={`relative overflow-hidden rounded-lg bg-stone-100 ${tall ? "aspect-[4/5]" : "aspect-square"} ${i === 1 ? "mt-8" : ""}`}>
                  {p?.images?.[0] && <img src={p.images[0].url} alt={p.name} className="h-full w-full object-cover" />}
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="border-y border-stone-200 bg-stone-50">
        <div className="container-x flex gap-2 overflow-x-auto py-4">
          {CATEGORIES.map((c) => (
            <Link key={c} to={`/shop?category=${encodeURIComponent(c)}`} className="whitespace-nowrap rounded-full border border-stone-300 bg-white px-4 py-1.5 text-sm hover:border-moss hover:text-moss">{c}</Link>
          ))}
        </div>
      </section>

      <section className="container-x mt-16">
        <div className="mb-6 flex items-end justify-between">
          <h2 className="text-3xl font-bold">New from the studios</h2>
          <Link to="/shop" className="text-sm font-medium text-moss hover:underline">See everything</Link>
        </div>
        {latest.loading ? <PageLoader /> : latest.data?.products?.length ? (
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4">{latest.data.products.map((p) => <ProductCard key={p._id} product={p} />)}</div>
        ) : (
          <Empty title="No products yet" hint="Once makers list their work it will show up here." action={<Link to="/sell" className="btn-primary">Open the first shop</Link>} />
        )}
      </section>

      {events.data?.events?.length > 0 && (
        <section className="mt-20 bg-moss py-16 text-white">
          <div className="container-x">
            <h2 className="text-3xl font-bold">Running now</h2>
            <p className="mt-2 text-white/75">Limited-time collections from our makers.</p>
            <div className="mt-8 grid gap-4 md:grid-cols-2">
              {events.data.events.slice(0, 2).map((e) => (
                <Link key={e._id} to={`/product/${e._id}`} className="flex gap-4 rounded-lg bg-white p-3 text-ink">
                  <img src={e.images?.[0]?.url} alt="" className="h-28 w-28 rounded object-cover" />
                  <div className="min-w-0 py-1">
                    <h3 className="truncate text-lg font-semibold">{e.name}</h3>
                    <p className="text-sm text-stone-500">by {e.shop?.name}</p>
                    <p className="mt-2 text-sm">{money(e.price)} · ends {date(e.endDate)}</p>
                  </div>
                </Link>
              ))}
            </div>
            <Link to="/events" className="mt-6 inline-block text-sm font-medium underline underline-offset-4">All events</Link>
          </div>
        </section>
      )}

      {popular.data?.products?.length > 0 && (
        <section className="container-x mt-20">
          <h2 className="mb-6 text-3xl font-bold">Most loved</h2>
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4">{popular.data.products.map((p) => <ProductCard key={p._id} product={p} />)}</div>
        </section>
      )}

      {shops.data?.shops?.length > 0 && (
        <section className="container-x mt-20">
          <div className="mb-6 flex items-end justify-between">
            <h2 className="text-3xl font-bold">Meet the makers</h2>
            <Link to="/makers" className="text-sm font-medium text-moss hover:underline">All makers</Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {shops.data.shops.slice(0, 4).map((s) => (
              <Link key={s._id} to={`/makers/${s._id}`} className="flex items-center gap-3 rounded-lg border border-stone-200 p-4 hover:border-moss">
                <Avatar src={s.avatar?.url} name={s.name} size={44} />
                <div className="min-w-0"><p className="truncate font-semibold">{s.name}</p><p className="text-sm text-stone-500">Joined {date(s.createdAt)}</p></div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
