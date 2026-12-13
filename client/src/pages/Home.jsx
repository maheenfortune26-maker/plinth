{/* Hero Section with Zoom-Consistent Boutique Shelf Background */}
      <section className="relative overflow-hidden bg-[#F7F3EE]">
        <img
          src="/hero-bg.jpeg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-full w-full object-contain object-bottom opacity-85"
        />
        {/* Balanced soft wash so text stays crisp at all zoom levels while shelf items remain visible */}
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