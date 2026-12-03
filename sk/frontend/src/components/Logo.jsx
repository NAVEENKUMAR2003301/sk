import { Link } from "react-router-dom";

export default function Logo({ size = "md", showText = false, link = true }) {
  // Adjusted heights for the rectangular logo
  const heights = {
    sm: "h-10",
    md: "h-12 md:h-14", 
    lg: "h-20 md:h-24",
  };
  
  const h = heights[size];

  const content = (
    <div className="flex items-center gap-3 group">
      {/* White background wrapper keeps the logo visible in Dark Mode & over video */}
      <div className="bg-white p-1.5 md:p-2 rounded-lg shadow-sm transition-transform duration-300 group-hover:scale-105">
        <img
          src="/logo.jpeg" 
          alt="S.K Events & Caterers"
          className={`${h} w-auto object-contain`}
          // Fallback in case image fails to load
          onError={(e) => {
            e.currentTarget.src = "https://via.placeholder.com/200x80?text=S.K+Events";
          }}
        />
      </div>
      
      {/* Optional text (hidden by default since your logo has text inside it) */}
      {showText && (
        <div className="leading-tight hidden md:block">
          <p className="font-display font-bold text-white group-hover:text-[var(--accent)] transition-colors">
            S.K Events
          </p>
          <p className="text-[9px] uppercase tracking-[0.25em] font-mono text-white/60">
            & Caterers
          </p>
        </div>
      )}
    </div>
  );

  if (link) {
    return (
      <Link to="/" className="inline-block">
        {content}
      </Link>
    );
  }

  return content;
}