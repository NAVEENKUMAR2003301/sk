import { useEffect } from "react";
import { useLocation } from "react-router-dom";

export default function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    // Force scroll to top instantly when the route changes
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "instant", // Use "instant" so it doesn't jitter with Lenis smooth scroll
    });
  }, [pathname]);

  return null;
}