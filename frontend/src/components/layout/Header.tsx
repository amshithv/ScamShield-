import { useState } from "react";
import { Menu, ShieldCheck, X } from "lucide-react";

const NAV_ITEMS = [
  { label: "Home", href: "#home" },
  { label: "How it works", href: "#how-it-works" },
  { label: "Safety resources", href: "#safety-resources" },
  { label: "Privacy", href: "#privacy" },
] as const;

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/90 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <a
          href="#home"
          className="flex items-center gap-2.5 rounded-lg py-0.5 text-[#172B45] transition hover:opacity-90"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#172B45] text-white shadow-xs">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="flex flex-col">
            <span className="text-base font-bold tracking-tight text-[#172B45]">
              SCAMSHIELD AI
            </span>
            <span className="text-[11px] font-medium text-[#697586]">
              Scam Triage &amp; Response
            </span>
          </span>
        </a>

        <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="rounded-lg px-3.5 py-2 text-sm font-medium text-[#697586] transition hover:bg-[#F7F8FA] hover:text-[#172B45]"
            >
              {item.label}
            </a>
          ))}
          <a
            href="#emergency"
            className="ml-2 rounded-lg border border-[#D9534F]/30 bg-[#D9534F]/8 px-3.5 py-2 text-sm font-semibold text-[#B4332F] transition hover:bg-[#D9534F]/15"
          >
            Emergency Help
          </a>
        </nav>

        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-nav-menu"
          aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
          className="inline-flex items-center justify-center rounded-lg border border-slate-200 p-2 text-[#172B45] transition hover:bg-[#F7F8FA] md:hidden"
        >
          {mobileMenuOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {mobileMenuOpen && (
        <nav
          id="mobile-nav-menu"
          aria-label="Mobile navigation"
          className="border-t border-slate-200 bg-white px-4 py-3 md:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#172B45] hover:bg-[#F7F8FA]"
              >
                {item.label}
              </a>
            ))}
            <a
              href="#emergency"
              onClick={() => setMobileMenuOpen(false)}
              className="mt-1 rounded-lg border border-[#D9534F]/30 bg-[#D9534F]/10 px-3 py-2.5 text-sm font-semibold text-[#B4332F]"
            >
              Emergency Help (1930)
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
