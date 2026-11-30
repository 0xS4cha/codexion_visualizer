import { useEffect } from "react";
import PageBackground from "@/components/Codexion/PageBackground";
import CodexionTimeline from "@/components/Codexion/CodexionTimeline";
import CodexionTable from "@/components/Codexion/CodexionTable";
import CodexionStats from "@/components/Codexion/CodexionStats";
import CodexionOptions from "@/components/Codexion/CodexionOptions";
import CodexionOutput from "@/components/Codexion/CodexionOutput";
import CodexionCommand from "@/components/Codexion/CodexionCommand";
import CodexionAnalysis from "@/components/Codexion/CodexionAnalysis";
import CodexionCompare from "@/components/Codexion/CodexionCompare";
import Header from "@/components/Codexion/Header";
import Footer from "@/components/Codexion/Footer";
import GitHubCTA from "@/components/Codexion/GitHubCTA";
import HubCTA from "@/components/Codexion/HubCTA";
import { CodexionSimulationProvider, useCodexionSimulationContext } from "@/context/CodexionSimulationContext";
import { useAppSelector, useAppDispatch } from "@/store/hooks";
import { setCommand, setOutput } from "@/store/features/inputSlice";
import { setInstantAction, setDongleCooldown } from "@/store/features/settingsSlice";
import { setActiveTab, setInputsCollapsed } from "@/store/features/viewSlice";
import type { VisualizerTab } from "@/store/features/viewSlice";
import { usePlayback } from "@/hooks/usePlayback";
import { usePulse } from "@/hooks/usePulse";
import { decodeShare } from "@/lib/share";
import { toast } from "sonner";
import { Link } from "react-router-dom";
import { ArrowRight, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";


const LEGEND = [
  { label: "compiling", dot: "bg-blue-400" },
  { label: "debugging", dot: "bg-violet-400" },
  { label: "refactoring", dot: "bg-emerald-400" },
  { label: "burned out", dot: "bg-red-400" },
];

function EmptyState() {
  return (
    <motion.section
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
      className="panel relative overflow-hidden"
      aria-labelledby="empty-title"
    >
      {/* faux timeline: hints at what the panel will become */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-28 opacity-[0.5] [mask-image:linear-gradient(to_top,black,transparent)]">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,var(--border)_1px,transparent_1px)] bg-[size:48px_100%]" />
        {[0, 1, 2].map((row) => (
          <div key={row} className="absolute left-0 right-0 flex gap-1.5 px-6" style={{ bottom: 14 + row * 26 }}>
            {[18, 9, 14, 6, 22, 11, 16].map((w, i) => (
              <span
                key={i}
                className={`h-3 rounded-[3px] ${LEGEND[(i + row) % 3].dot} opacity-20`}
                style={{ width: `${w + ((row * 7 + i * 3) % 6)}%` }}
              />
            ))}
          </div>
        ))}
      </div>

      <div className="relative flex flex-col gap-5 px-6 pt-10 pb-36 sm:px-10">
        <span className="eyebrow flex items-center gap-2">
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-signal opacity-60 motion-reduce:animate-none" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-signal" />
          </span>
          Waiting for a run
        </span>
        <h2 id="empty-title" className="max-w-lg text-3xl font-semibold leading-[1.1] tracking-tight text-foreground sm:text-4xl">
          Read your scheduler like an oscilloscope.
        </h2>
        <p className="max-w-md text-[15px] leading-relaxed text-muted-foreground">
          Run a local simulation, paste your program&apos;s output, or connect the live bridge. Every coder becomes a lane, every action a block on the timeline.
        </p>
        <ul className="flex flex-wrap gap-x-5 gap-y-2 pt-1">
          {LEGEND.map(({ label, dot }) => (
            <li key={label} className="flex items-center gap-2 font-mono text-xs text-muted-foreground">
              <span className={`h-2 w-2 rounded-[2px] ${dot}`} />
              {label}
            </li>
          ))}
        </ul>
      </div>
    </motion.section>
  );
}

const TABS: VisualizerTab[] = ['timeline', 'table', 'analysis', 'compare'];

function PlaybackDriver() {
  const { data } = useCodexionSimulationContext();
  usePlayback(data ? data.visualToReal(data.maxTime) : null, data ? data.visualToReal(data.minTime) : 0);
  return null;
}

function AnalysisStatus() {
  const { data, isLoading, error } = useCodexionSimulationContext();
  if (error) return <span className="text-xs text-red-300">Analysis failed: {error.message}</span>;
  if (isLoading) return <span className="font-mono text-xs text-subtle-foreground animate-pulse">Analyzing…</span>;
  if (!data) return null;
  const errors = data.issues.filter((i) => i.type === 'error').length;
  return (
    <span className="flex flex-wrap items-center gap-2 text-xs">
      <span className={`font-mono ${errors ? 'text-red-300' : 'text-emerald-300/90'}`}>
        {errors ? `${errors} error${errors > 1 ? 's' : ''} found` : 'No errors found'}
      </span>
      <span className="text-subtle-foreground/50" aria-hidden>·</span>
      <Link to="/hub" className="group flex items-center gap-1 text-muted-foreground hover:text-foreground transition-colors">
        {errors ? 'See how others hit this in the Hub' : 'Stress-test it with community edge cases'}
        <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-0.5" />
      </Link>
    </span>
  );
}

export default function Visualizer() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tabParam = params.get("tab");
    if (tabParam && (TABS as string[]).includes(tabParam)) {
      dispatch(setActiveTab(tabParam as VisualizerTab));
    }
    const shareParam = params.get("share");
    if (shareParam) {
      decodeShare(shareParam).then((run) => {
        if (!run) {
          toast.error("This share link is invalid or corrupted.");
          return;
        }
        dispatch(setCommand(run.command));
        dispatch(setOutput(run.output));
        if (run.instantActionPadding !== undefined) dispatch(setInstantAction(run.instantActionPadding));
        if (run.dongleCooldown !== undefined) dispatch(setDongleCooldown(run.dongleCooldown));
      });
    }
    if (tabParam || shareParam) {
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, [dispatch]);

  const activeTab = useAppSelector((state) => state.view.activeTab);
  const hasOutput = useAppSelector((state) => state.user_input.output.some(line => line.trim() !== ''));
  const pulse = usePulse();
  const command = useAppSelector((state) => state.user_input.command);
  const collapsedPref = useAppSelector((state) => state.view.inputsCollapsed);
  const collapsed = collapsedPref && hasOutput;

  useEffect(() => {
    // "[" folds/unfolds the input column, like a sidebar toggle in an editor.
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "[" || e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      if (!hasOutput) return;
      e.preventDefault();
      dispatch(setInputsCollapsed(!collapsedPref));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [dispatch, collapsedPref, hasOutput]);

  return (
    <CodexionSimulationProvider>
      <PlaybackDriver />
      <PageBackground />

      <Header />

      <main className="min-h-screen pt-20 pb-20 px-4 sm:px-6 max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
          className={`grid grid-cols-1 gap-5 items-start ${collapsed ? "" : "lg:grid-cols-[380px_minmax(0,1fr)]"}`}
        >
          <motion.div
            initial={{ opacity: 0, x: -15 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className={`space-y-4 ${collapsed ? "lg:hidden" : ""}`}
          >
            <CodexionCommand />
            <CodexionOutput />
            <CodexionOptions />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 15 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            className="min-w-0 space-y-6"
          >
            <AnimatePresence mode="wait">
              {hasOutput ? (
                <motion.div
                  key="dashboard-content"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="space-y-6"
                >
                  <div className="flex items-stretch gap-2">
                  <button
                    type="button"
                    onClick={() => dispatch(setInputsCollapsed(!collapsed))}
                    aria-pressed={collapsed}
                    aria-label={collapsed ? "Show the input panels" : "Hide the input panels"}
                    title={collapsed ? "Show inputs  [" : "Hide inputs  ["}
                    className="hidden lg:inline-flex panel h-11 w-11 shrink-0 items-center justify-center text-muted-foreground transition-colors hover:text-foreground hover:border-white/20"
                  >
                    {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
                  </button>
                  <Tabs value={activeTab} onValueChange={(val) => dispatch(setActiveTab(val as VisualizerTab))} className="min-w-0 flex-1">
                    <TabsList className="w-full flex justify-start h-11! overflow-x-auto bg-card border border-border p-1 rounded-[10px] backdrop-blur-sm [scrollbar-width:none]">
                      <TabsTrigger value="timeline" className="flex-1 shrink-0 min-w-max px-3 rounded-md text-[13px] font-medium transition-colors duration-150 data-active:!bg-white/[0.07] data-active:!border-border">
                        <span className="sm:hidden">Timeline</span>
                        <span className="hidden sm:inline">Timeline & Stats</span>
                      </TabsTrigger>
                      <TabsTrigger value="table" className="flex-1 shrink-0 min-w-max px-3 rounded-md text-[13px] font-medium transition-colors duration-150 data-active:!bg-white/[0.07] data-active:!border-border">
                        <span className="sm:hidden">Table</span>
                        <span className="hidden sm:inline">Circle Table</span>
                      </TabsTrigger>
                      <TabsTrigger value="analysis" className="flex-1 shrink-0 min-w-max px-3 rounded-md text-[13px] font-medium transition-colors duration-150 data-active:!bg-white/[0.07] data-active:!border-border">
                        <span className="sm:hidden">Analysis</span>
                        <span className="hidden sm:inline">Analysis & Metrics</span>
                      </TabsTrigger>
                      <TabsTrigger value="compare" className="flex-1 shrink-0 min-w-max px-3 rounded-md text-[13px] font-medium transition-colors duration-150 data-active:!bg-white/[0.07] data-active:!border-border">
                        Compare
                      </TabsTrigger>
                    </TabsList>
                  </Tabs>
                  </div>
                  <div className="-mt-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-1">
                    {collapsed && command.trim() ? (
                      <button
                        type="button"
                        onClick={() => dispatch(setInputsCollapsed(false))}
                        className="hidden lg:block max-w-[50%] truncate font-mono text-xs text-subtle-foreground hover:text-foreground transition-colors"
                        title="Edit the command"
                      >
                        {command.trim()}
                      </button>
                    ) : <span />}
                    <AnalysisStatus />
                  </div>

                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeTab}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.15 }}
                      className="space-y-6"
                    >
                      {activeTab === "timeline" && (
                        <>
                          <CodexionTimeline />
                          <CodexionStats />
                        </>
                      )}
                      {activeTab === "table" && <CodexionTable />}
                      {activeTab === "analysis" && <CodexionAnalysis />}
                      {activeTab === "compare" && <CodexionCompare />}
                    </motion.div>
                  </AnimatePresence>
                </motion.div>
              ) : (
                <div className="space-y-6">
                  <EmptyState key="empty-state" />
                  <HubCTA hub={pulse?.hub ?? null} />
                  <GitHubCTA pulse={pulse} />
                </div>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      </main>

      <Footer />
    </CodexionSimulationProvider>
  );
}
