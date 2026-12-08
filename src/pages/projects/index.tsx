import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useState, useCallback, useMemo } from "react";
import {
    HiMiniArrowTopRightOnSquare,
    HiMiniXMark,
    HiMiniChevronLeft,
    HiMiniChevronRight,
    HiMiniCodeBracket,
} from "react-icons/hi2";
import SEOHead from "@/components/seo/SEOHead";
import { projects, filters, statusConfig, getProjectGroups, matchesFilter } from "@/data/projects";
import type { FilterType, Project } from "@/types/project";
import { getLanguage, getStage, formatUpdated } from "@/lib/project-meta";

const isPlainAscii = (value: string) => /^[ -~]*$/.test(value);

// ─── Lightbox ──────────────────────────────────────────────────────────────
export interface LightboxProps {
    images: string[];
    title: string;
    startIndex: number;
    onClose: () => void;
}

export const Lightbox = ({ images, title, startIndex, onClose }: LightboxProps) => {
    const [current, setCurrent] = useState(startIndex);
    const prev = useCallback(() => setCurrent((c) => (c - 1 + images.length) % images.length), [images.length]);
    const next = useCallback(() => setCurrent((c) => (c + 1) % images.length), [images.length]);

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[200] grid grid-rows-[auto_1fr_auto] gap-4 bg-black/90 p-4"
            role="dialog"
            aria-modal="true"
            aria-label={`${title} gallery`}
            onClick={onClose}
        >
            <div className="grid grid-cols-[1fr_auto] items-center gap-4 text-ink">
                <p className="text-sm">{title} · {current + 1} of {images.length}</p>
                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close gallery"
                    className="grid size-10 place-items-center rounded-md border border-line text-ink hover:border-accent"
                >
                    <HiMiniXMark className="text-lg" />
                </button>
            </div>

            <div className="grid grid-cols-[auto_1fr_auto] items-center gap-3" onClick={(e) => e.stopPropagation()}>
                {images.length > 1 ? (
                    <button type="button" onClick={prev} aria-label="Previous image" className="grid size-11 place-items-center rounded-md border border-line text-ink hover:border-accent">
                        <HiMiniChevronLeft className="text-xl" />
                    </button>
                ) : <span />}
                <div className="relative grid h-full min-h-0 place-items-center">
                    <Image
                        src={images[current]}
                        alt={`${title} screenshot ${current + 1}`}
                        width={1400}
                        height={900}
                        className="max-h-[72vh] w-auto rounded-md object-contain"
                        priority
                        unoptimized={!isPlainAscii(images[current])}
                    />
                </div>
                {images.length > 1 ? (
                    <button type="button" onClick={next} aria-label="Next image" className="grid size-11 place-items-center rounded-md border border-line text-ink hover:border-accent">
                        <HiMiniChevronRight className="text-xl" />
                    </button>
                ) : <span />}
            </div>

            {images.length > 1 ? (
                <div className="grid grid-flow-col auto-cols-max justify-center gap-2 overflow-x-auto" onClick={(e) => e.stopPropagation()}>
                    {images.map((img, i) => (
                        <button
                            key={img}
                            type="button"
                            aria-label={`Show image ${i + 1}`}
                            aria-current={i === current ? "true" : undefined}
                            onClick={() => setCurrent(i)}
                            className={`relative h-10 w-16 overflow-hidden rounded border-2 ${i === current ? "border-accent" : "border-transparent opacity-50 hover:opacity-90"}`}
                        >
                            <Image src={img} alt="" fill sizes="64px" className="object-cover" unoptimized={!isPlainAscii(img)} />
                        </button>
                    ))}
                </div>
            ) : <span />}
        </motion.div>
    );
};

// ─── Project card ──────────────────────────────────────────────────────────
interface CardProps {
    project: Project;
    onOpenLightbox: (project: Project, i: number) => void;
    featured?: boolean;
}

const ProjectCard = ({ project, onOpenLightbox, featured = false }: CardProps) => {
    const hasImages = project.images.length > 0;
    const isLiveLink = project.link !== "#" && !project.link.includes("github");
    const isGithubLink = !isLiveLink && project.link.includes("github");
    const stage = getStage(project);
    const Icon = project.Icon;
    const status = statusConfig[project.status];
    const updatedLabel = formatUpdated(project.updated);

    const preview = (
        <div className={`cover-zoom relative overflow-hidden bg-paper ${featured ? "aspect-[16/10] lg:aspect-auto lg:h-full lg:min-h-[22rem]" : "aspect-[16/10]"}`}>
            {hasImages ? (
                <Image
                    src={project.previewImage}
                    alt={`${project.title} preview`}
                    fill
                    className="object-cover object-top"
                    sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
                    unoptimized={!isPlainAscii(project.previewImage)}
                />
            ) : project.cover ? (
                <Image
                    src={project.cover}
                    alt={`${project.title} cover`}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
                    unoptimized
                />
            ) : (
                <div className="grid size-full place-items-center text-mute">
                    <Icon className="text-6xl opacity-40" aria-hidden="true" />
                </div>
            )}
            <div className="pointer-events-none absolute inset-x-3 top-3 z-10 flex items-start justify-between gap-2">
                <span
                    className={`inline-flex items-center gap-1.5 rounded-full border bg-black/60 px-2.5 py-1 text-xs font-medium backdrop-blur-md ${status.text} ${status.border}`}
                >
                    <span className={`size-1.5 rounded-full ${status.dot}`} aria-hidden="true" />
                    {status.label}
                </span>
                {updatedLabel && (
                    <span className="rounded-full border border-white/15 bg-black/60 px-2.5 py-1 text-xs text-white/80 backdrop-blur-md">
                        Updated {updatedLabel}
                    </span>
                )}
            </div>
        </div>
    );

    return (
        <motion.div
            layout
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className={featured ? "lg:col-span-full" : undefined}
        >
        <article
            style={{ ["--accent" as string]: project.accent }}
            className={`panel overflow-hidden ${featured ? "beam grid lg:grid-cols-[1.15fr_1fr]" : "grid h-full grid-rows-[auto_1fr]"}`}
        >
            {project.slug ? (
                <Link href={`/projects/${project.slug}`} aria-label={`${project.title} case study`}>{preview}</Link>
            ) : hasImages ? (
                <button type="button" onClick={() => onOpenLightbox(project, 0)} aria-label={`Open ${project.title} gallery`} className="block text-left">
                    {preview}
                </button>
            ) : (
                preview
            )}

            <div className={`grid content-start gap-3 ${featured ? "p-6 lg:p-8" : "p-5"}`}>
                <p className="meta">{project.role ?? project.category}</p>
                <h3 className={featured ? "h2" : "h3"}>{project.title}</h3>
                <p className={`muted ${featured ? "" : "line-clamp-3"}`}>{project.description}</p>
                <ul className="flex flex-wrap gap-1.5" aria-label="Language, stage and stack">
                    <li className="tag tag-accent whitespace-nowrap">{getLanguage(project)}</li>
                    <li className={`tag whitespace-nowrap ${stage === "Production" ? "tag-accent" : ""}`}>{stage}</li>
                    {project.tech.slice(0, featured ? 6 : 3).map((t) => (
                        <li key={t} className="tag whitespace-nowrap">{t}</li>
                    ))}
                </ul>

                <div className="mt-auto flex flex-wrap gap-x-5 gap-y-2 border-t rule pt-4 text-[0.9375rem]">
                    {project.slug && <Link href={`/projects/${project.slug}`} className="link">Case study</Link>}
                    {isLiveLink && (
                        <a href={project.link} target="_blank" rel="noopener noreferrer" className="link icon-link">
                            <HiMiniArrowTopRightOnSquare aria-hidden="true" /> Live site
                        </a>
                    )}
                    {isGithubLink && (
                        <a href={project.link} target="_blank" rel="noopener noreferrer" className="link icon-link">
                            <HiMiniCodeBracket aria-hidden="true" /> GitHub
                        </a>
                    )}
                    {project.githubLink && (
                        <a href={project.githubLink} target="_blank" rel="noopener noreferrer" className="link icon-link">
                            <HiMiniCodeBracket aria-hidden="true" /> Source
                        </a>
                    )}
                    {hasImages && !project.slug && (
                        <button type="button" onClick={() => onOpenLightbox(project, 0)} className="link">Gallery</button>
                    )}
                </div>
            </div>
        </article>
        </motion.div>
    );
};

// ─── Page ──────────────────────────────────────────────────────────────────
const ProjectsPage = () => {
    const [activeFilter, setActiveFilter] = useState<FilterType>("All");
    const [lightbox, setLightbox] = useState<{ project: Project; index: number } | null>(null);

    const groups = useMemo(
        () =>
            getProjectGroups()
                .map((group) => ({ ...group, projects: group.projects.filter((p) => matchesFilter(p, activeFilter)) }))
                .filter((group) => group.projects.length > 0),
        [activeFilter],
    );
    const total = groups.reduce((sum, group) => sum + group.projects.length, 0);
    const openLightbox = useCallback((project: Project, index = 0) => {
        if (project.images.length > 0) setLightbox({ project, index });
    }, []);

    return (
        <>
            <SEOHead
                title="Projects | Ahmed Hamdy, Full-Stack Engineer"
                description="Systems shipped to production by Ahmed Hamdy: SaaS platforms, tourism apps, ERPs and AI-powered tools built with Next.js, Laravel, Bun and AWS."
                path="/projects"
            />

            <div className="wrap grid gap-10 pb-24 pt-16">
                <header className="grid gap-4">
                    <p className="eyebrow w-max">Stop 01 · Projects</p>
                    <h1 className="h1">Projects</h1>
                    <p className="lede">
                        {projects.length} systems across platform engineering, AI, business software and client work.
                        Led by an internal developer platform and the three systems built for Al Kayan.
                    </p>
                </header>

                <div role="group" aria-label="Filter projects by status" className="flex flex-wrap gap-2">
                    {filters.map((filter) => {
                        const count = projects.filter((p) => matchesFilter(p, filter)).length;
                        const selected = activeFilter === filter;
                        return (
                            <button
                                key={filter}
                                type="button"
                                aria-pressed={selected}
                                onClick={() => setActiveFilter(filter)}
                                className={`min-h-10 rounded-full border px-4 text-sm font-medium transition-colors ${
                                    selected
                                        ? "border-signal bg-[var(--signal-wash)] text-signal"
                                        : "border-white/15 text-mute hover:border-signal hover:text-signal"
                                }`}
                            >
                                {statusConfig[filter].label} ({count})
                            </button>
                        );
                    })}
                </div>

                <p role="status" className="meta">Showing {total} of {projects.length} projects</p>

                <div className="grid gap-16">
                    {groups.map((group) => (
                        <section key={group.id} aria-labelledby={`group-${group.id}`} className="grid gap-6">
                            <header className="grid gap-1">
                                <h2 id={`group-${group.id}`} className="h2">{group.title}</h2>
                                <p className="muted max-w-2xl">{group.summary}</p>
                            </header>
                            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                                <AnimatePresence mode="popLayout">
                                    {group.projects.map((project, i) => (
                                        <ProjectCard
                                            key={project.title}
                                            project={project}
                                            onOpenLightbox={openLightbox}
                                            featured={Boolean(group.featured) && i === 0}
                                        />
                                    ))}
                                </AnimatePresence>
                            </div>
                        </section>
                    ))}
                </div>

                {total === 0 && <p className="muted py-16 text-center">No projects match this filter.</p>}
            </div>

            <AnimatePresence>
                {lightbox && (
                    <Lightbox
                        images={lightbox.project.images}
                        title={lightbox.project.title}
                        startIndex={lightbox.index}
                        onClose={() => setLightbox(null)}
                    />
                )}
            </AnimatePresence>
        </>
    );
};

export default ProjectsPage;
