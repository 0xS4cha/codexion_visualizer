import { Link } from "react-router-dom";

const LINKS = [
    { to: "/privacy", label: "Privacy" },
    { to: "/terms", label: "Terms" },
];

export default function Footer() {
    return (
        <footer className="border-t border-border bg-background/80 backdrop-blur-sm">
            <div className="mx-auto max-w-7xl flex flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 sm:px-6 py-4">
                <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.14em] text-subtle-foreground">
                    <span className="text-muted-foreground">Codexion</span>
                    <span aria-hidden className="h-3 w-px bg-border" />
                    <span>42 Common Core</span>
                </div>
                <nav className="flex items-center gap-5 text-[13px]" aria-label="Footer">
                    {LINKS.map(({ to, label }) => (
                        <Link key={to} to={to} className="text-muted-foreground hover:text-foreground transition-colors">
                            {label}
                        </Link>
                    ))}
                    <a
                        href="https://github.com/0xS4cha/codexion_visualizer"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-muted-foreground hover:text-foreground transition-colors"
                    >
                        GitHub ↗
                    </a>
                </nav>
            </div>
        </footer>
    )
}
