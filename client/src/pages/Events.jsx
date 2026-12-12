import { Link } from "react-router-dom";
import useFetch from "../app/useFetch";
import { Empty, PageLoader } from "../components/ui";
import { money, date } from "../app/format";

const daysLeft = (d) => Math.max(0, Math.ceil((new Date(d) - Date.now()) / 86400000));

export default function Events() {
  const { data, loading } = useFetch("/events");
  return (
    <div className="container-x py-10">
      <h1 className="text-4xl font-bold">Events</h1>
      <p className="mt-2 max-w-xl text-stone-700">Limited-run drops and seasonal offers. Each runs for a fixed window, then it's gone.</p>
      <div className="mt-10">
        {loading ? <PageLoader /> : data?.events?.length ? (
          <div className="grid gap-6 md:grid-cols-2">
            {data.events.map((e) => (
              <Link key={e._id} to={`/product/${e._id}`} className="group flex flex-col overflow-hidden rounded-lg border border-stone-200 hover:border-moss sm:flex-row">
                <div className="aspect-square bg-stone-100 sm:w-48 sm:shrink-0"><img src={e.images?.[0]?.url} alt="" className="h-full w-full object-cover" /></div>
                <div className="flex flex-1 flex-col p-5">
                  <p className="text-sm text-stone-500">{e.shop?.name}</p>
                  <h2 className="mt-1 text-xl font-semibold">{e.name}</h2>
                  <p className="mt-2 line-clamp-2 text-sm text-stone-700">{e.description}</p>
                  <div className="mt-auto flex items-center justify-between pt-4">
                    <span className="font-semibold">{money(e.price)}</span>
                    <span className="text-sm text-stone-500">{new Date(e.startDate) > Date.now() ? `Starts ${date(e.startDate)}` : `${daysLeft(e.endDate)} days left`}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : <Empty title="No events running" hint="Check back soon. Makers add new drops all the time." />}
      </div>
    </div>
  );
}
