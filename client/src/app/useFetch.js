import { useCallback, useEffect, useState } from "react";
import http, { errMsg } from "../api/http";

export default function useFetch(url, params, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const run = useCallback(() => {
    setLoading(true);
    return http.get(url, { params })
      .then((r) => { setData(r.data); setError(""); })
      .catch((e) => setError(errMsg(e)))
      .finally(() => setLoading(false));
    // eslint-disable-next-line
  }, [url, JSON.stringify(params), ...deps]);

  useEffect(() => { run(); }, [run]);
  return { data, loading, error, reload: run, setData };
}
