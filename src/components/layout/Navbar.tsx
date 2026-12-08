import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useRouter } from "next/router";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { FaGithub, FaLinkedinIn, FaWhatsapp } from "react-icons/fa";
import { HiMiniArrowUpRight, HiMiniBars3, HiMiniXMark } from "react-icons/hi2";
import Logo from "@/components/layout/Logo";
import { PRIMARY_LINKS, WORK_LINKS, isActivePath } from "@/config/navigation";

const SOCIALS = [
    { label: "GitHub", href: "https://github.com/Ahmed-Hamdy101", Icon: FaGithub },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/ahmed-hamdy-ah/", Icon: FaLinkedinIn },
    { label: "WhatsApp", href: "https://wa.me/201141640812", Icon: FaWhatsapp },
];

/** Stations on the route line shown in the desktop bar. Contact is the call-to-action button instead. */
const STOPS = [...WORK_LINKS, ...PRIMARY_LINKS.filter((link) => link.href !== "/contact")].map((link) => ({
    href: link.href,
    label: link.href === "/work" ? "Work" : link.label,
}));

const EASE = [0.16, 1, 0.3, 1] as const;

const FLAT = {
    backgroundColor: "rgba(5,8,12,0)",
    borderColor: "rgba(143,232,255,0)",
    backdropFilter: "blur(0px)",
};

const GLASS = {
    backgroundColor: "rgba(5,8,12,0.72)",
    borderColor: "rgba(143,232,255,0.18)",
    backdropFilter: "blur(14px)",
};

/** Full-screen mobile menu, rendered in a portal so it is not trapped by the header's transforms. */
function MobileMenu({ open, onClose, pathname }: { open: boolean; onClose: () => void; pathname: string }) {
    const [mounted, setMounted] = useState(false);

    useEffect(() => setMounted(true), []);

    useEffect(() => {
        if (!open) return;
        const previous = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
        const onResize = () => window.innerWidth >= 1024 && onClose();
        document.addEventListener("keydown", onKey);
        window.addEventListener("resize", onResize);
        return () => {
            document.body.style.overflow = previous;
            document.removeEventListener("keydown", onKey);
            window.removeEventListener("resize", onResize);
        };
    }, [open, onClose]);

    if (!mounted) return null;

    let step = 0;
    const item = () => ({
        initial: { opacity: 0, y: 28 },
        animate: { opacity: 1, y: 0 },
        transition: { delay: 0.12 + step++ * 0.055, duration: 0.5, ease: EASE },
    });

    return createPortal(
        <AnimatePresence>
            {open && (
                <motion.div
                    id="mobile-menu"
                    role="dialog"
                    aria-modal="true"
                    aria-label="Site menu"
                    initial={{ clipPath: "inset(0 0 100% 0)" }}
                    animate={{ clipPath: "inset(0 0 0% 0)" }}
                    exit={{ clipPath: "inset(0 0 100% 0)" }}
                    transition={{ duration: 0.55, ease: EASE }}
                    className="fixed inset-0 z-[60] grid grid-rows-[auto_1fr_auto] overflow-y-auto bg-deep text-ink"
                >
                    <div className="grid h-[4.5rem] grid-cols-[1fr_auto] items-center gap-4 px-5">
                        <Logo />
                        <button
                            type="button"
                            onClick={onClose}
                            aria-label="Close menu"
                            className="grid size-11 place-items-center rounded-full border border-line transition-colors hover:border-signal hover:text-signal"
                        >
                            <HiMiniXMark className="text-2xl" />
                        </button>
                    </div>

                    <nav aria-label="Mobile navigation" className="grid content-center gap-8 px-5 py-6">
                        <div className="grid gap-3">
                            <motion.p {...item()} className="eyebrow">Work</motion.p>
                            <ul className="grid gap-1">
                                {WORK_LINKS.map(({ href, label, description }) => (
                                    <motion.li key={href} {...item()}>
                                        <Link
                                            href={href}
                                            onClick={onClose}
                                            aria-current={isActivePath(pathname, href) ? "page" : undefined}
                                            className={`grid gap-0.5 py-1.5 ${isActivePath(pathname, href) ? "text-signal" : "text-ink"}`}
                                        >
                                            <span className="text-[clamp(2rem,9vw,2.75rem)] font-bold leading-none tracking-[-0.04em]">{label}</span>
                                            {description && <span className="text-sm font-normal tracking-normal text-mute">{description}</span>}
                                        </Link>
                                    </motion.li>
                                ))}
                            </ul>
                        </div>

                        <ul className="grid gap-1 border-t border-line pt-6">
                            {PRIMARY_LINKS.map(({ href, label }) => (
                                <motion.li key={href} {...item()}>
                                    <Link
                                        href={href}
                                        onClick={onClose}
                                        aria-current={isActivePath(pathname, href) ? "page" : undefined}
                                        className={`block py-1.5 text-[clamp(2rem,9vw,2.75rem)] font-bold leading-none tracking-[-0.04em] ${
                                            isActivePath(pathname, href) ? "text-signal" : "text-ink"
                                        }`}
                                    >
                                        {label}
                                    </Link>
                                </motion.li>
                            ))}
                        </ul>
                    </nav>

                    <motion.div {...item()} className="grid gap-4 border-t border-line px-5 pb-8 pt-5">
                        <Link href="/schedule" onClick={onClose} className="btn btn-primary min-h-12">
                            Book a 30-minute call
                        </Link>
                        <ul className="grid grid-flow-col justify-start gap-2" aria-label="Profiles">
                            {SOCIALS.map(({ label, href, Icon }) => (
                                <li key={label}>
                                    <a
                                        href={href}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        aria-label={label}
                                        className="grid size-11 place-items-center rounded-full border border-line text-mute transition-colors hover:border-signal hover:text-signal"
                                    >
                                        <Icon />
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>,
        document.body
    );
}

export default function Navbar() {
    const router = useRouter();
    const pathname = router?.pathname || "";
    const [menuOpen, setMenuOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);

    const { scrollY } = useScroll();

    useMotionValueEvent(scrollY, "change", (value) => {
        const next = value > 24;
        if (next !== scrolled) setScrolled(next);
    });

    useEffect(() => {
        const close = () => setMenuOpen(false);
        router.events.on("routeChangeStart", close);
        return () => router.events.off("routeChangeStart", close);
    }, [router.events]);

    return (
        <>
            <motion.header
                initial={{ y: -70, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.8, ease: EASE }}
                className="pointer-events-none fixed inset-x-0 top-0 z-50 px-3 pt-3"
            >
                <motion.div
                    initial={false}
                    animate={scrolled ? GLASS : FLAT}
                    transition={{ duration: 0.45, ease: EASE }}
                    className="pointer-events-auto mx-auto flex h-14 max-w-[72rem] items-center justify-between gap-4 rounded-full border py-2 pl-4 pr-2"
                >
                    <Logo />

                    <nav aria-label="Main navigation" className="hidden lg:block">
                        <ol className="route">
                            {STOPS.map(({ href, label }) => (
                                <li key={href}>
                                    <Link href={href} className="stop" aria-current={isActivePath(pathname, href) ? "page" : undefined}>
                                        {label}
                                    </Link>
                                </li>
                            ))}
                        </ol>
                    </nav>

                    <div className="flex items-center gap-2">
                        <Link
                            href="/contact"
                            className="group hidden h-10 items-center gap-1.5 rounded-full bg-accent px-5 text-[0.9375rem] font-semibold text-deep transition-transform hover:scale-[1.03] active:scale-95 sm:inline-flex"
                        >
                            Get in touch
                            <HiMiniArrowUpRight aria-hidden="true" className="shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                        </Link>
                        <button
                            type="button"
                            className="grid size-10 place-items-center rounded-full border border-white/20 text-white transition-colors hover:border-signal hover:text-signal lg:hidden"
                            aria-expanded={menuOpen}
                            aria-controls="mobile-menu"
                            aria-label="Open menu"
                            onClick={() => setMenuOpen(true)}
                        >
                            <HiMiniBars3 className="text-2xl" />
                        </button>
                    </div>
                </motion.div>
            </motion.header>

            <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} pathname={pathname} />
        </>
    );
}
