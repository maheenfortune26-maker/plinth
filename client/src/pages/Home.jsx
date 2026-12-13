import { Link } from "react-router-dom";
import { ShieldCheck, RotateCcw, Sparkles, MessageSquare, ArrowRight, Store } from "lucide-react";
import useFetch from "../app/useFetch";
import ProductCard from "../components/ProductCard";
import { Empty, PageLoader, Avatar } from "../components/ui";
import { CATEGORIES, date, money } from "../app/format";

export default function Home() {
  const latest = useFetch("/products", { limit: 8, sort: "newest" });
  const popular = useFetch("/products", { limit: 4, sort: "popular" });
  const events = useFetch("/events");
  const shops = useFetch("/shops");

  const products = latest.data?.products || [];
  const hero = products.slice(0, 4);
  const storeList = shops.data?.shops || [];

  return (
    <>
      {/* Hero Section with Zoom-Consistent Boutique Shelf Background */}
      <section className="relative overflow-hidden bg-[#F7F3EE]">
        <img
          src="/hero-bg.jpeg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-full w-full object-contain object-bottom opacity-85"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-white/85 via-white/50 to-white/25" />

        <div className="container-x relative z-10 grid items-center gap-10 pb-14 pt-10 md:grid-cols-12 md:pb-20 md:pt-16">
          <div className="md:col-span-6 md:pr-6">
            <h1 className="text-[2.75rem] font-semibold leading-[1.06] text-ink sm:text-6xl">
              Elevate your every day.
            </h1>
            <p className="mt-5 max-w-md text-base leading-relaxed text-stone-800 sm:text-lg">
              Discover unique handcrafted ceramics, stationery, jewelry, and home goods from independent stores, delivered straight from the artisan’s studio.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link to="/shop" className="btn-primary px-6 py-3">
                Shop New Arrivals
                <ArrowRight size={16} />
              </Link>
              <Link to="/makers" className="btn-outline bg-white/90 px-6 py-3">
                Explore Independent Stores
              </Link>
              <Link to="/sell" className="px-2 py-2 text-sm font-medium text-stone-800 underline-offset-4 hover:text-ink hover:underline">
                Open Your Shop
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-stone-300/80 pt-5 text-xs text-stone-600">
              <span>✓ Verified Independent Makers</span>
              <span>•</span>
              <span>Shop Direct</span>
              <span>•</span>
              <span>Secure Payments</span>
            </div>
          </div>

          {/* Asymmetric Editorial Collage with Store Tags */}
          <div className="md:col-span-6">
            <div className="grid grid-cols-2 gap-3.5">
              {[0, 1, 2, 3].map((i) => {
                const p = hero[i];
                const tall = i % 3 === 0;
                return (
                  <Link
                    key={i}
                    to={p ? `/product/${p._id}` : "/shop"}
                    className={`group relative overflow-hidden rounded-xl bg-white shadow-sm ${
                      tall ? "aspect-[4/5]" : "aspect-square"
                    } ${i === 1 ? "mt-7" : ""}`}
                  >
                    {p?.images?.[0] && (
                      <img
                        src={p.images[0].url}
                        alt={p.name}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    )}
                    {p?.shop?.name && (
                      <span className="absolute bottom-3 left-3 rounded bg-white/95 px-2.5 py-1 text-[11px] font-medium text-ink shadow-sm backdrop-blur-sm">
                        by {p.shop.name}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Value / Trust Bar */}
      <section className="border-y border-stone-200 bg-white">
        <div className="container-x grid grid-cols-2 gap-4 py-4 text-xs font-medium text-stone-700 sm:text-sm md:grid-cols-4">
          <div className="flex items-center justify-center gap-2">
            <Sparkles size={16} className="shrink-0 text-charcoal" />
            <span>Handcrafted &amp; Small-Batch</span>
          </div>
          <div className="flex items-center justify-center gap-2">
            <RotateCcw size={16} className="shrink-0 text-charcoal" />
            <span>Easy 30-Day Returns</span>
          </div>
          <div className="flex items-center justify-center gap-2">
            <MessageSquare size={16} className="shrink-0 text-charcoal" />
            <span>Direct Maker Support</span>
          </div>
          <div className="flex items-center justify-center gap-2">
            <ShieldCheck size={16} className="shrink-0 text-charcoal" />
            <span>100% Safe &amp; Secure Checkout</span>
          </div>
        </div>
      </section>

      {/* Circular Category Strip */}
      <section className="container-x mt-12">
        <div className="flex items-start gap-6 overflow-x-auto pb-2 md:justify-between">
          {CATEGORIES.map((c, idx) => {
            const thumb = products[idx % Math.max(products.length, 1)]?.images?.[0]?.url;
            return (
              <Link
                key={c}
                to={`/shop?category=${encodeURIComponent(c)}`}
                className="group flex min-w-[84px] flex-col items-center text-center"
              >
                <div className="h-20 w-20 overflow-hidden rounded-full border border-stone-200 bg-stone-100 transition-all group-hover:border-charcoal">
                  {thumb ? (
                    <img
                      src={thumb}
                      alt={c}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-xs font-medium text-stone-500">
                      {c.slice(0, 2)}
                    </div>
                  )}
                </div>
                <span className="mt-2.5 text-xs font-semibold text-ink">{c}</span>
                <span className="mt-0.5 text-[11px] text-stone-500 group-hover:text-ink">
                  Shop Now →
                </span>
              </Link>
            );
          })}

          <Link
            to="/makers"
            className="group flex min-w-[84px] flex-col items-center text-center"
          >
            <div className="flex h-20 w-20 items-center justify-center rounded-full border border-stone-200 bg-white text-ink transition-all group-hover:border-charcoal">
              <Store size={24} />
            </div>
            <span className="mt-2.5 text-xs font-semibold text-ink">View All Stores</span>
            <span className="mt-0.5 text-[11px] text-stone-500 group-hover:text-ink">
              Browse →
            </span>
          </Link>
        </div>
      </section>

      {/* 3-Column Editorial Spotlight Banners */}
      {storeList.length > 0 && (
        <section className="container-x mt-12">
          <div className="grid gap-4 md:grid-cols-3">
            {storeList.slice(0, 3).map((s, idx) => {
              const bannerImg =
                s.banner?.url ||
                products[idx]?.images?.[0]?.url ||
                s.avatar?.url;
              return (
                <Link
                  key={s._id}
                  to={`/makers/${s._id}`}
                  className="group relative h-56 overflow-hidden rounded-xl bg-stone-800"
                >
                  {bannerImg && (
                    <img
                      src={bannerImg}
                      alt={s.name}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/25 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-5 text-white">
                    <p className="text-[10px] font-semibold uppercase tracking-widest text-stone-200">
                      Featured Studio
                    </p>
                    <h3 className="mt-1 font-sans text-lg font-semibold text-white">
                      {s.name}
                    </h3>
                    <span className="mt-2 inline-block text-xs font-medium text-stone-100 group-hover:underline">
                      Shop {s.name} →
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* New Arrivals Grid */}
      <section className="container-x mt-16">
        <div className="mb-6 flex items-end justify-between">
          <h2 className="text-3xl font-semibold">New Arrivals</h2>
          <Link to="/shop" className="text-sm font-medium text-ink hover:underline">
            View All →
          </Link>
        </div>
        {latest.loading ? (
          <PageLoader />
        ) : products.length ? (
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4">
            {products.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        ) : (
          <Empty
            title="No products yet"
            hint="Once stores list their products they will show up here."
            action={
              <Link to="/sell" className="btn-primary">
                Open the first shop
              </Link>
            }
          />
        )}
      </section>

      {/* Featured Independent Stores */}
      {storeList.length > 0 && (
        <section className="container-x mt-20">
          <div className="mb-6 flex items-end justify-between">
            <h2 className="text-3xl font-semibold">Featured Independent Stores</h2>
            <Link to="/makers" className="text-sm font-medium text-ink hover:underline">
              All stores →
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {storeList.slice(0, 4).map((s) => (
              <div
                key={s._id}
                className="flex flex-col justify-between rounded-xl border border-stone-200 bg-white p-4 transition-colors hover:border-stone-300"
              >
                <div className="flex items-center gap-3">
                  <Avatar src={s.avatar?.url} name={s.name} size={46} />
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-ink">{s.name}</p>
                    <p className="text-xs text-stone-500">Joined {date(s.createdAt)}</p>
                  </div>
                </div>
                <Link
                  to={`/makers/${s._id}`}
                  className="mt-4 inline-flex w-full items-center justify-center rounded bg-charcoal px-3 py-2 text-xs font-medium text-stone-50 transition-colors hover:bg-charcoal-soft"
                >
                  Visit Store →
                </Link>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Running Now — Light Cards */}
      {events.data?.events?.length > 0 && (
        <section className="container-x mt-20">
          <div className="mb-5 flex items-end justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                Running Now — Limited-Time Drops
              </p>
              <h2 className="mt-1 text-2xl font-semibold text-ink">
                Curated seasonal collections
              </h2>
            </div>
            <Link to="/events" className="text-sm font-medium text-ink hover:underline">
              All events →
            </Link>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {events.data.events.slice(0, 2).map((e) => (
              <Link
                key={e._id}
                to={`/product/${e._id}`}
                className="group flex items-center gap-4 rounded-xl border border-stone-200 bg-white p-3.5 transition-colors hover:border-stone-300"
              >
                <img
                  src={e.images?.[0]?.url}
                  alt={e.name}
                  className="h-24 w-24 shrink-0 rounded-lg bg-stone-100 object-cover"
                />
                <div className="min-w-0 flex-1">
                  <h3 className="truncate font-sans text-base font-semibold text-ink group-hover:underline">
                    {e.name}
                  </h3>
                  <p className="mt-0.5 text-xs text-stone-500">by {e.shop?.name}</p>
                  <div className="mt-2.5 flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-ink">{money(e.price)}</span>
                    <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-[11px] font-medium text-stone-700">
                      Ends {date(e.endDate)}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Most Loved */}
      {popular.data?.products?.length > 0 && (
        <section className="container-x mt-20">
          <div className="mb-6 flex items-end justify-between">
            <h2 className="text-3xl font-semibold">Most Loved</h2>
            <Link to="/shop?sort=popular" className="text-sm font-medium text-ink hover:underline">
              View All →
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4">
            {popular.data.products.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}