import { useEffect, useState } from "react";

const readRoute = () => window.location.hash.slice(1) || "/inicio";
export const navigate = (path) => {
  window.location.hash = path;
};
export function useHashRoute() {
  const [route, setRoute] = useState(readRoute);
  useEffect(() => {
    const changed = () => {
      setRoute(readRoute());
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", changed);
    return () => window.removeEventListener("hashchange", changed);
  }, []);
  return route;
}
