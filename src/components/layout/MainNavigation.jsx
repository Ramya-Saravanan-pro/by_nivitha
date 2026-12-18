
import { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

const navigationLinks = [
  { label: "Thoughts", path: "/thoughts" },
];

export default function MainNavigation() {
  const [lightNavbar, setLightNavbar] = useState(true);

  
  useEffect(() => {
    const sections = [
      document.getElementById("hero-section"),
      document.getElementById("journal-section"),
      document.getElementById("footer-section"),
    ].filter(Boolean);

    const observer = new IntersectionObserver(
      (entries) => {
        const visibleSection = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) =>
              b.intersectionRatio - a.intersectionRatio
          )[0];

        if (visibleSection) {
          const darkSection = [
            "hero-section",
            "footer-section",
          ].includes(visibleSection.target.id);

          setLightNavbar(darkSection);
        }
      },
      {
        threshold: [0, 0.1, 0.25, 0.5],
        rootMargin: "-96px 0px -45% 0px",
      }
    );

    sections.forEach((section) => observer.observe(section));

    return () => observer.disconnect();
  }, []);


  const theme = lightNavbar
    ? {
        background: "bg-[#fbf9f5]",
        border: "border-[#ded5e7]",
        brand: "text-[#241b2d]",
        accent: "text-[#8064a8]",
        muted: "text-[#756d7c]",
        hover: "hover:text-[#241b2d]",
        button: "border-[#8064a8] text-[#8064a8] hover:bg-[#8064a8] hover:text-white",
        underline: "bg-[#8064a8]",
      }
    : {
        background: "bg-[#241b2d]",
        border: "border-white/10",
        brand: "text-[#fbf9f5]",
        accent: "text-[#c6adeb]",
        muted: "text-[#d0c8d5]",
        hover: "hover:text-white",
        button: "border-[#c6adeb] text-[#c6adeb] hover:bg-[#c6adeb] hover:text-[#241b2d]",
        underline: "bg-[#c6adeb]",
      };

  return (
    <header
      className={`sticky top-0 z-50 border-b transition-colors duration-500 ${theme.background} ${theme.border}`}
    >
      <nav className="mx-auto flex h-24 max-w-7xl items-center justify-between px-6 md:px-12">
        <Link to="/" className="flex flex-col">
          <span className={`font-serif text-3xl tracking-tight ${theme.brand}`}>
            Nivitha<span className={theme.accent}>.</span>
          </span>
          <span className={`mt-0.5 text-[9px] uppercase tracking-[0.25em] ${theme.muted}`}>
            Personal journal
          </span>
        </Link>

        <div className="flex items-center gap-5 md:gap-10">
          {navigationLinks.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `relative py-2 text-xs transition-colors duration-500 md:text-sm ${
                  isActive ? theme.accent : `${theme.muted} ${theme.hover}`
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {item.label}
                  <span
                    className={`absolute -bottom-1 left-0 h-px transition-all duration-300 ${theme.underline} ${
                      isActive ? "w-full" : "w-0"
                    }`}
                  />
                </>
              )}
            </NavLink>
          ))}

          {/* <Link
            to="/contact"
            className={`group flex items-center gap-2 rounded-full border px-4 py-2.5 text-xs transition-all duration-500 md:px-5 md:text-sm ${theme.button}`}
          >
            Let's connect
            <ArrowUpRight
              size={15}
              className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </Link> */}
        </div>
      </nav>
    </header>
  );
}
