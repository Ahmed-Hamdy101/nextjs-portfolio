import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { MotionValue, motion, useMotionValueEvent, useScroll, useTransform } from "framer-motion";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";

export interface StageProject {
    title: string;
    href: string;
    image: string;
    note: string;
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const pad = (n: number) => String(n).padStart(2, "0");

const CARD =
    "group relative block overflow-hidden rounded-3xl border border-white/15 bg-[#0b0f15] shadow-[0_40px_80px_-40px_rgba(0,0,0,0.9)] transition-colors hover:border-[#8fe8ff]/60";

function CardBody({ project, index }: { project: StageProject; index: number }) {
    return (
        <>
            <span className="relative block aspect-[16/10] w-full overflow-hidden">
                <Image
                    src={project.image}
                    alt=""
                    fill
                    sizes="(max-width: 768px) 72vw, 480px"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <span className="absolute inset-0 bg-gradient-to-t from-[#0b0f15] via-transparent to-transparent" />
                <span className="absolute left-4 top-4 rounded-full bg-black/65 px-3 py-1 text-[0.6875rem] font-semibold uppercase tracking-[0.22em] text-[#8fe8ff]">
                    Station {pad(index + 1)}
                </span>
            </span>
            <span className="grid gap-1 px-5 pb-5 pt-3">
                <span className="text-xl font-bold leading-tight tracking-tight text-white">{project.title}</span>
                <span className="text-[0.8125rem] text-white/60">{project.note}</span>
            </span>
        </>
    );
}

interface StageCardProps {
    project: StageProject;
    index: number;
    count: number;
    progress: MotionValue<number>;
}

/** One card on the arc: its distance from the centre drives its slide, depth, tilt and fade. */
function StageCard({ project, index, count, progress }: StageCardProps) {
    const offset = useTransform(progress, (p) => index - p * (count - 1));
    const x = useTransform(offset, (o) => `${clamp(o, -3, 3) * 108 - 50}%`);
    const rotateY = useTransform(offset, (o) => clamp(-o * 30, -52, 52));
    const z = useTransform(offset, (o) => -Math.min(Math.abs(o), 3) * 240);
    const scale = useTransform(offset, (o) => 1 - Math.min(Math.abs(o), 3) * 0.04);
    const opacity = useTransform(offset, (o) => clamp(1.15 - Math.abs(o) * 0.42, 0, 1));
    const zIndex = useTransform(offset, (o) => 20 - Math.round(Math.abs(o) * 4));

    return (
        <motion.li
            style={{ x, y: "-50%", z, rotateY, scale, opacity, zIndex }}
            className="absolute left-1/2 top-1/2 w-[min(72vw,30rem)]"
        >
            <Link href={project.href} className={CARD}>
                <CardBody project={project} index={index} />
            </Link>
        </motion.li>
    );
}

export default function ProjectStage({ projects }: { projects: StageProject[] }) {
    const ref = useRef<HTMLElement>(null);
    const count = projects.length;
    const prefersReduced = usePrefersReducedMotion();
    const [hydrated, setHydrated] = useState(false);
    const [active, setActive] = useState(0);
    useEffect(() => setHydrated(true), []);
    const still = hydrated && Boolean(prefersReduced);

    const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
    useMotionValueEvent(scrollYProgress, "change", (p) => {
        const next = clamp(Math.round(p * (count - 1)), 0, Math.max(0, count - 1));
        setActive((current) => (current === next ? current : next));
    });

    const header = (
        <header className="wrap grid gap-4 md:grid-cols-[1fr_auto] md:items-end">
            <div className="grid gap-3">
                <p className="eyebrow">Now boarding</p>
                <h2 className="h2">Selected work</h2>
            </div>
            <div className="flex items-baseline gap-4">
                {!still && (
                    <p className="flex items-baseline gap-2" aria-hidden="true">
                        <span className="text-[clamp(2.25rem,5vw,4rem)] font-bold leading-none tabular-nums text-white">{pad(active + 1)}</span>
                        <span className="text-mute">/ {pad(count)}</span>
                    </p>
                )}
                <Link href="/projects" className="link">All projects</Link>
            </div>
        </header>
    );

    if (!count) return null;

    if (still) {
        return (
            <section id="work" data-section data-free className="border-t border-line py-24">
                <div className="grid gap-12">
                    {header}
                    <ul className="wrap grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-label="Projects">
                        {projects.map((p, i) => (
                            <li key={p.href}>
                                <Link href={p.href} className={CARD}>
                                    <CardBody project={p} index={i} />
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>
            </section>
        );
    }

    const current = projects[active];

    return (
        <section
            id="work"
            ref={ref}
            data-section
            data-free
            className="relative border-t border-line"
            style={{ height: `${count * 60 + 140}vh` }}
        >
            <div
                className="sticky flex flex-col justify-center gap-8 overflow-hidden py-8"
                style={{ top: "var(--header-h)", height: "calc(100svh - var(--header-h))" }}
            >
                {header}

                <ul
                    aria-label="Projects"
                    className="relative h-[min(30rem,56svh)] w-full"
                    style={{ perspective: 1500, perspectiveOrigin: "50% 45%" }}
                >
                    {projects.map((p, i) => (
                        <StageCard key={p.href} project={p} index={i} count={count} progress={scrollYProgress} />
                    ))}
                </ul>

                <p className="wrap text-center text-sm text-mute" aria-live="polite">
                    <span className="font-semibold text-white">{current?.title}</span>
                    {current ? <span> · {current.note}</span> : null}
                </p>
            </div>
        </section>
    );
}
