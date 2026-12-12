import { Link } from "react-router-dom";
import useFetch from "../app/useFetch";
import { Avatar, Empty, PageLoader } from "../components/ui";
import { date } from "../app/format";

export default function Makers() {
  const { data, loading } = useFetch("/shops");
  return (
    <div className="container-x py-10">
      <h1 className="text-4xl font-bold">Makers</h1>
      <p className="mt-2 max-w-xl text-stone-700">Every shop here is run by the person who makes the work.</p>
      <div className="mt-10">
        {loading ? <PageLoader /> : data?.shops?.length ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {data.shops.map((s) => (
              <Link key={s._id} to={`/makers/${s._id}`} className="flex items-start gap-4 rounded-lg border border-stone-200 p-5 hover:border-moss">
                <Avatar src={s.avatar?.url} name={s.name} size={56} />
                <div className="min-w-0">
                  <h2 className="truncate text-lg font-semibold">{s.name}</h2>
                  <p className="text-sm text-stone-500">Joined {date(s.createdAt)}</p>
                  {s.description && <p className="mt-2 line-clamp-2 text-sm text-stone-700">{s.description}</p>}
                </div>
              </Link>
            ))}
          </div>
        ) : <Empty title="No shops yet" />}
      </div>
    </div>
  );
}
