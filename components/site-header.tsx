"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  GitCompareArrows,
  Menu,
  ShoppingBag,
  UserRound,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { ThemeToggle } from "./theme-toggle";
import { Brand } from "./brand";
import { CompareTray } from "./compare-tray";
import { ViewTransition } from "react";

import { useComparison } from "./compare-state";

interface SiteHeaderProps {
  bagCount: number;
  links: readonly { label: string; href: string }[];
}

export function SiteHeader({ links, bagCount }: SiteHeaderProps) {
  const pathname = usePathname();
  const { ids } = useComparison();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const sync = () => setScrolled(window.scrollY > 8);
    sync();
    window.addEventListener("scroll", sync, { passive: true });
    return () => window.removeEventListener("scroll", sync);
  }, []);
  const navigation = useRef<HTMLElement>(null);
  const bag = useRef<HTMLAnchorElement>(null);
  const previousCount = useRef(bagCount);
  useEffect(() => {
    if (
      bagCount > previousCount.current &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      bag.current?.animate(
        [
          { transform: "scale(1)" },
          { transform: "scale(1.16) translateY(-2px)", offset: 0.42 },
          { transform: "scale(1)" },
        ],
        { duration: 370, easing: "ease-in-out" },
      );
    }
    previousCount.current = bagCount;
  }, [bagCount]);
  const menuToggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (open) navigation.current?.querySelector("a")?.focus();
  }, [open]);

  return (
    <header
      className="site-header"
      data-scrolled={scrolled}
      data-selected={ids.length > 0}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          setOpen(false);
          menuToggle.current?.focus();
        }
      }}
    >
      <div className="shell header-content">
        <Brand />

        <nav
          ref={navigation}
          id="main-navigation"
          aria-label="Main navigation"
          className={"main-nav" + (open ? " is-open" : "")}
        >
          {links.map(({ href, label }) => {
            const active =
              href === "/" ? pathname === href : pathname.startsWith(href);
            return (
              <Link
                href={href}
                key={href}
                aria-current={active ? "page" : undefined}
                onClick={() => setOpen(false)}
              >
                {label}
              </Link>
            );
          })}
        </nav>
        <div className="header-actions">
          <Link
            href="/compare"
            className="compare-link"
            aria-label={`Compare, ${ids.length} selected`}
            onClick={() => setOpen(false)}
          >
            <GitCompareArrows size={17} aria-hidden="true" />
            <span>Compare</span>
            <ViewTransition key={ids.length} enter="count-in">
              <span className="compare-count" aria-hidden="true">
                {ids.length}
              </span>
            </ViewTransition>
          </Link>
          <Link
            href="/dashboard"
            className="header-utility"
            aria-label="Account"
            title="Account"
            aria-current={
              pathname.startsWith("/dashboard") ? "page" : undefined
            }
          >
            <UserRound size={19} aria-hidden="true" />
          </Link>
          <Link
            ref={bag}
            href="/cart"
            className="header-utility"
            aria-label={bagCount ? "Bag, " + bagCount + " items" : "Bag"}
            title="Shopping bag"
            aria-current={pathname === "/cart" ? "page" : undefined}
          >
            <ShoppingBag size={19} aria-hidden="true" />
            {bagCount > 0 && (
              <span className="bag-count" aria-hidden="true">
                {bagCount}
              </span>
            )}
          </Link>
          <ThemeToggle />
          <button
            ref={menuToggle}
            type="button"
            className="icon-button menu-toggle"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-controls="main-navigation"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {open ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </div>
      <CompareTray href="/compare" />
    </header>
  );
}
