import { Link } from "react-router-dom";
import Logo from "./Logo";

const DEVELOPER_URL = "https://portfolio-hhdd.vercel.app/";

export default function Footer() {
  return (
    <footer
      className="border-t"
      style={{ backgroundColor: "var(--bg)", borderColor: "var(--border)" }}
    >
      <div className="container-fluid py-16 md:py-24">
        <div
          className="grid lg:grid-cols-12 gap-12 lg:gap-8 pb-16 border-b"
          style={{ borderColor: "var(--border)" }}
        >
          {/* Brand & Logo */}
          <div className="lg:col-span-4">
            <div className="mb-6">
              <Logo size="lg" link={false} />
            </div>
            <p className="text-sm leading-relaxed max-w-sm mb-6" style={{ color: "var(--fg-muted)" }}>
              Crafting unforgettable celebrations in Trichy & beyond since 1993.
              Weddings, corporate events, and premium catering handled with care.
            </p>

            {/* Social Links */}
            <div className="flex gap-3">
              <a href="https://www.instagram.com/skeventstrichy/?hl=en" target="_blank" rel="noreferrer" aria-label="Instagram"
                className="w-10 h-10 rounded-full border flex items-center justify-center transition-all duration-300 hover:bg-[var(--fg)] hover:text-[var(--bg)] hover:border-[var(--fg)]"
                style={{ borderColor: "var(--border)", color: "var(--fg-muted)" }}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>
              </a>
              <a href="https://www.facebook.com/profile.php?id=61596992551897" target="_blank" rel="noreferrer" aria-label="Facebook"
                className="w-10 h-10 rounded-full border flex items-center justify-center transition-all duration-300 hover:bg-[var(--fg)] hover:text-[var(--bg)] hover:border-[var(--fg)]"
                style={{ borderColor: "var(--border)", color: "var(--fg-muted)" }}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path></svg>
              </a>
              <a href="https://jsdl.in/DT-57S8WNK3" target="_blank" rel="noreferrer" aria-label="JustDial"
                className="w-10 h-10 rounded-full border flex items-center justify-center transition-all duration-300 hover:bg-[var(--fg)] hover:text-[var(--bg)] hover:border-[var(--fg)]"
                style={{ borderColor: "var(--border)", color: "var(--fg-muted)" }}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="M12 8v4l3 3"></path></svg>
              </a>
            </div>
          </div>

          {/* Navigation */}
          <div className="lg:col-span-3">
            <p className="label mb-6" style={{ color: "var(--fg-muted)" }}>
              [ Navigation ]
            </p>
            <ul className="space-y-4 text-sm font-medium">
              {[
                ["Home", "/"],
                ["About Us", "/about"],
                ["Services", "/services"],
                ["Portfolio", "/gallery"],
                ["Contact", "/contact"],
              ].map(([label, to]) => (
                <li key={to}>
                  <Link
                    to={to}
                    className="inline-block transition-colors duration-300 hover:text-[var(--accent)]"
                    style={{ color: "var(--fg)" }}
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div className="lg:col-span-5">
            <p className="label mb-6" style={{ color: "var(--fg-muted)" }}>
              [ Contact ]
            </p>
            <ul className="space-y-4 text-sm" style={{ color: "var(--fg-muted)" }}>
              <li className="leading-relaxed">
                No.17, Vasantha Nagar,
                <br />
                Viswas Nagar Extension,
                <br />
                Karumandapam, Trichy,
                <br />
                Tamil Nadu
              </li>
              <li className="pt-2 flex flex-col gap-2">
                <a href="tel:9443412661" className="flex items-center gap-2 transition-colors hover:text-[var(--accent)]">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>
                  94434 12661
                </a>
                <a href="tel:9342012661" className="flex items-center gap-2 transition-colors hover:text-[var(--accent)]">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>
                  93420 12661
                </a>
              </li>
              <li className="pt-2">
                <a href="https://wa.me/919443412661" target="_blank" rel="noreferrer"
                  className="inline-flex items-center gap-2 text-green-500 hover:text-green-400 transition-colors"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>
                  WhatsApp Us
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div
          className="pt-8 flex flex-col md:flex-row md:flex-wrap justify-between items-center gap-3 md:gap-4 text-center md:text-left text-xs font-mono uppercase tracking-widest"
          style={{ color: "var(--fg-muted)" }}
        >
          <p>© {new Date().getFullYear()} S.K Events & Caterers.</p>
          <p>Made in Trichy, India</p>

          {/* Developer credit: lets visitors who need a website or web app reach the developer */}
          <p className="w-full md:w-auto flex flex-wrap items-center justify-center gap-x-2 gap-y-1 normal-case tracking-normal font-sans text-xs">
            <span>Need a website or web app?</span>
            <a
              href={DEVELOPER_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Visit the developer's portfolio to build your website or web application (opens in a new tab)"
              className="inline-flex items-center gap-1 min-h-[44px] md:min-h-0 font-semibold underline underline-offset-4 decoration-1 transition-colors duration-300 hover:text-[var(--accent)]"
              style={{ color: "var(--fg)" }}
            >
              Visit my portfolio
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 17 17 7"></path><path d="M7 7h10v10"></path></svg>
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}