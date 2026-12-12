import { useSearchParams } from "react-router-dom";
import { SlidersHorizontal } from "lucide-react";
import { useState } from "react";
import useFetch from "../app/useFetch";
import ProductCard from "../components/ProductCard";
import { Empty, PageLoader } from "../components/ui";
import { CATEGORIES } from "../app/format";

export default function Shop() {
  const [sp, setSp] = useSearchParams();
  const [filters, setFilters] = useState(false);
  const params = Object.fromEntries(sp);
  const page = Number(params.page || 1);
  const { data, loading } = useFetch("/products", { ...params, page, limit: 12 });

  const set = (k, v) => {
    const next = new URLSearchParams(sp);
    v ? next.set(k, v) : next.delete(k);
    if (k !== "page") next.delete("page");
    setSp(next);
  };

  const Panel = (
    <div className="space-y-7">
      <div>
        <h3 className="mb-3 font-sans text-sm font-semibold">Category</h3>
        <div className="space-y-1.5">
          <button onClick={() => set("category", "")} className={`block text-sm ${!params.category ? "font-semibold text-moss" : "text-stone-700 hover:text-ink"}`}>All</button>
          {CATEGORIES.map((c) => (
            <button key={c} onClick={() => set("category", c)} className={`block text-sm ${params.category === c ? "font-semibold text-moss" : "text-stone-700 hover:text-ink"}`}>{c}</button>
          ))}
        </div>
      </div>
      <div>
        <h3 className="mb-3 font-sans text-sm font-semibold">Price</h3>
        <div className="flex items-center gap-2">
          <input className="input" type="number" min="0" placeholder="Min" defaultValue={params.min} onBlur={(e) => set("min", e.target.value)} aria-label="Minimum price" />
          <span className="text-stone-500">to</span>
          <input className="input" type="number" min="0" placeholder="Max" defaultValue={params.max} onBlur={(e) => set("max", e.target.value)} aria-label="Maximum price" />
        </div>
      </div>
    </div>
  );

  return (
    <div className="container-x py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-bold">{params.q ? `Results for “${params.q}”` : params.category || "Shop everything"}</h1>
          {data && <p className="mt-1 text-sm text-stone-500">{data.total} {data.total === 1 ? "item" : "items"}</p>}
        </div>
        <div className="flex items-center gap-2">
          <button className="btn-outline md:hidden" onClick={() => setFilters((v) => !v)}><SlidersHorizontal size={16} />Filters</button>
          <select className="input w-auto" value={params.sort || "newest"} onChange={(e) => set("sort", e.target.value)} aria-label="Sort by">
            <option value="newest">Newest</option>
            <option value="popular">Most popular</option>
            <option value="rating">Top rated</option>
            <option value="priceAsc">Price, low to high</option>
            <option value="priceDesc">Price, high to low</option>
          </select>
        </div>
      </div>

      <div className="mt-8 grid gap-10 md:grid-cols-[200px_1fr]">
        <aside className={`${filters ? "block" : "hidden"} md:block`}>{Panel}</aside>
        <section>
          {loading ? <PageLoader /> : data?.products?.length ? (
            <>
              <div className="grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-3">{data.products.map((p) => <ProductCard key={p._id} product={p} />)}</div>
              {data.pages > 1 && (
                <div className="mt-12 flex items-center justify-center gap-3">
                  <button className="btn-outline" disabled={page <= 1} onClick={() => set("page", page - 1)}>Previous</button>
                  <span className="text-sm text-stone-500">Page {page} of {data.pages}</span>
                  <button className="btn-outline" disabled={page >= data.pages} onClick={() => set("page", page + 1)}>Next</button>
                </div>
              )}
            </>
          ) : (
            <Empty title="Nothing matches those filters" hint="Try a different category or widen the price range." action={<button className="btn-outline" onClick={() => setSp({})}>Clear filters</button>} />
          )}
        </section>
      </div>
    </div>
  );
}
