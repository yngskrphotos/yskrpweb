"use client";

import { useState } from "react";
import BrandLogo from "./BrandLogo";

export default function Nav({
  name,
  instagram,
}: {
  name: string;
  instagram: string;
}) {
  const [o, s] = useState(false);

  const links = [
    "Home:/",
    "Portfolio:/#portfolio",
    "About:/#about",
    "Services:/#services",
    "Contact:/#contact",
    `Instagram:https://instagram.com/${instagram}`,
  ];

  return (
    <header className="relative z-50 border-b-2 border-ink bg-paper lg:sticky lg:top-0">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 lg:px-12">
        <BrandLogo name={name} placement="header" />

        <button
          className="border-2 border-ink px-3 py-2 font-semibold transition-colors hover:bg-ink hover:text-paper lg:hidden"
          aria-expanded={o}
          aria-controls="nav"
          onClick={() => s(!o)}
        >
          {o ? "Close" : "Menu"}
        </button>

        <nav
          id="nav"
          aria-label="Main"
          className={`absolute left-0 right-0 top-full origin-top border-b-2 border-ink bg-paper p-5 transition-[transform,opacity,visibility] duration-300 lg:visible lg:static lg:translate-y-0 lg:scale-y-100 lg:border-0 lg:p-0 lg:opacity-100 ${
            o
              ? "visible translate-y-0 scale-y-100 opacity-100"
              : "invisible -translate-y-3 scale-y-95 opacity-0"
          }`}
        >
          <ul className="flex flex-col gap-2 text-xl lg:flex-row lg:items-center lg:gap-7 lg:text-base">
            {links.map((link, i) => {
              const [label, href] = link.split(/:(.+)/);
              const external = href.startsWith("http");

              return (
                <li
                  key={label}
                  style={{
                    transitionDelay: o ? `${80 + i * 55}ms` : "0ms",
                  }}
                  className={`transition-all duration-300 lg:translate-x-0 lg:opacity-100 lg:delay-0 ${
                    o
                      ? "translate-x-0 opacity-100"
                      : "-translate-x-5 opacity-0"
                  }`}
                >
                  <a
                    className="navlink font-semibold"
                    href={href}
                    onClick={() => s(false)}
                    {...(external
                      ? {
                          target: "_blank",
                          rel: "noopener noreferrer",
                        }
                      : {})}
                  >
                    {label}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </header>
  );
}
