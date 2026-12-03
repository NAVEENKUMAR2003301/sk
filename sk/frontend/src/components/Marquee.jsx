export default function Marquee({ children, reverse = false, className = "" }) {
  return (
    <div className="overflow-hidden py-4">
      <div
        className={`flex gap-12 whitespace-nowrap ${
          reverse ? "animate-marquee-reverse" : "animate-marquee"
        } ${className}`}
        style={{ width: "max-content" }}
      >
        {children}
        {children}
      </div>
    </div>
  );
}