import { useMemo, useState } from "react";
import { useAppSelector, useAppDispatch } from '@/store/hooks';
import { setCommand, setOutput } from "@/store/features/inputSlice";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Share, Dices, RefreshCw, ChevronDown, AlertCircle } from "lucide-react";
import { useLiveConnection } from "@/hooks/useLiveConnection";
import LiveHelpPopover from "@/components/Codexion/LiveHelpPopover";
import { runCodexionSimulationWithParams } from "@/core/codexionLocalSimulation";
import {
    DEFAULT_BINARY,
    PARAM_FIELDS,
    PRESETS,
    formatCommand,
    randomParams,
    resolveParams,
    splitCommand,
    validateCommand,
} from "@/core/commandParams";
import type { CodexionParams } from "@/core/commandParams";
import { buildShareUrl, MAX_URL_LENGTH } from "@/lib/share";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type Mode = "form" | "raw";

export default function CodexionCommand() {
    const command = useAppSelector((state) => state.user_input.command);
    const output = useAppSelector((state) => state.user_input.output);
    const settings = useAppSelector((state) => state.settings);
    const liveUrl = settings.liveUrl;
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const [mode, setMode] = useState<Mode>("raw");
    const [isSharing, setIsSharing] = useState(false);
    const hasCommand = command.trim().length > 0;
    const hasOutput = output.some(line => line.trim() !== '');

    const { isConnected, isActive, bridge, startConnection, stopConnection, rerun } = useLiveConnection(liveUrl);

    const errors = useMemo(() => validateCommand(command), [command]);
    const formParams = useMemo(() => resolveParams(command), [command]);
    const binary = splitCommand(command).binary ?? DEFAULT_BINARY;

    const applyParams = (params: CodexionParams) => {
        dispatch(setCommand(formatCommand(params, binary)));
    };

    const updateField = (key: keyof CodexionParams, value: string) => {
        if (key === "scheduler") {
            applyParams({ ...formParams, scheduler: value === "fifo" ? "fifo" : "edf" });
            return;
        }
        const n = parseInt(value, 10);
        applyParams({ ...formParams, [key]: Number.isNaN(n) ? 0 : n });
    };

    const handleSimulate = () => {
        let cmdToRun = command.trim();
        if (!cmdToRun) {
            cmdToRun = formatCommand(PRESETS[0].params);
            dispatch(setCommand(cmdToRun));
        }
        if (errors.some((e) => e.field !== "command")) {
            toast.error("Fix the command errors before running the simulation.");
            return;
        }
        const generatedLog = runCodexionSimulationWithParams(resolveParams(cmdToRun));
        dispatch(setOutput(generatedLog.split('\n')));
    };

    const handleShare = async () => {
        if (!hasOutput) return;
        setIsSharing(true);
        try {
            const url = await buildShareUrl({
                command,
                output,
                instantActionPadding: settings.instantActionPadding,
                dongleCooldown: settings.dongleCooldown,
            });
            await navigator.clipboard.writeText(url);
            if (url.length > MAX_URL_LENGTH) {
                toast.warning("Link copied, but it is very long and some apps may truncate it.");
            } else {
                toast.success("Shareable link copied to clipboard!");
            }
        } catch {
            toast.error("Failed to generate the share link.");
        } finally {
            setIsSharing(false);
        }
    };

    const fieldError = (key: keyof CodexionParams) => errors.find((e) => e.field === key)?.message;

    return (
        <section className="panel flex flex-col" aria-labelledby="params-title">
            <div className="panel-header">
                <div className="flex flex-col gap-0.5">
                    <span className="eyebrow">01 · Input</span>
                    <h2 id="params-title" className="panel-title">Parameters</h2>
                </div>
                <div className="flex items-center gap-0.5 rounded-md border border-border bg-black/25 p-0.5 text-xs" role="tablist" aria-label="Input mode">
                        {(["raw", "form"] as Mode[]).map((m) => (
                            <button
                                key={m}
                                type="button"
                                role="tab"
                                aria-selected={mode === m}
                                onClick={() => setMode(m)}
                                className={`rounded-[5px] px-2.5 py-1 font-medium transition-colors ${mode === m ? "bg-white/10 text-foreground" : "text-subtle-foreground hover:text-foreground"}`}
                            >
                                {m === "raw" ? "Command" : "Form"}
                            </button>
                        ))}
                </div>
            </div>
            <div className="flex flex-col gap-3 p-5">
                {mode === "raw" ? (
                    <textarea
                        value={command}
                        onChange={(e) => dispatch(setCommand(e.target.value))}
                        placeholder={`./codexion <coders> <time_to_burnout> <time_to_compile> <time_to_debug> <time_to_refactor> <nb_compiles_required> <dongle_cooldown> <scheduler>`}
                        className="field min-h-[92px] resize-none px-3.5 py-3 leading-relaxed"
                        spellCheck={false}
                        aria-label="Codexion command"
                    />
                ) : (
                    <div className="grid grid-cols-2 gap-x-3 gap-y-2.5">
                        {PARAM_FIELDS.map((f) => (
                            <label key={f.key} className="flex flex-col gap-1">
                                <span className="eyebrow tracking-[0.08em]">{f.label}</span>
                                <input
                                    type="number"
                                    min={f.min}
                                    max={f.max}
                                    value={formParams[f.key] as number}
                                    onChange={(e) => updateField(f.key, e.target.value)}
                                    aria-invalid={!!fieldError(f.key)}
                                    className={`field h-9 px-2.5 tabular-nums ${fieldError(f.key) ? "!border-destructive/60" : ""}`}
                                />
                            </label>
                        ))}
                        <label className="flex flex-col gap-1">
                            <span className="eyebrow tracking-[0.08em]">Scheduler</span>
                            <select
                                value={formParams.scheduler}
                                onChange={(e) => updateField("scheduler", e.target.value)}
                                className="field h-9 px-2 cursor-pointer"
                            >
                                <option value="fifo" className="bg-popover">fifo</option>
                                <option value="edf" className="bg-popover">edf</option>
                            </select>
                        </label>
                    </div>
                )}

                {errors.length > 0 && (
                    <ul className="space-y-1 rounded-md border border-destructive/20 bg-destructive/[0.06] p-2.5 text-xs text-destructive" role="alert">
                        {errors.map((e, i) => (
                            <li key={i} className="flex gap-1.5">
                                <AlertCircle className="mt-0.5 h-3 w-3 shrink-0" />
                                {e.message}
                            </li>
                        ))}
                    </ul>
                )}

                <div className="flex gap-2">
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <button type="button" className="btn-quiet flex-1">
                                Presets
                                <ChevronDown className="h-3.5 w-3.5" />
                            </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent className="w-72">
                            {PRESETS.map((p) => (
                                <DropdownMenuItem key={p.name} onClick={() => applyParams(p.params)} className="flex flex-col items-start gap-0.5">
                                    <span className="text-[13px] font-medium">{p.name}</span>
                                    <span className="text-xs text-muted-foreground">{p.description}</span>
                                </DropdownMenuItem>
                            ))}
                        </DropdownMenuContent>
                    </DropdownMenu>
                    <button
                        type="button"
                        onClick={() => applyParams(randomParams())}
                        className="btn-quiet flex-1"
                        title="Generate random edge-case parameters"
                    >
                        <Dices className="h-3.5 w-3.5" />
                        Randomize
                    </button>
                </div>

                <div className="grid grid-cols-2 gap-2 border-t border-border pt-4 mt-1">
                    <button
                        type="button"
                        onClick={handleSimulate}
                        className="btn-signal"
                    >
                        Run Local Simulation
                    </button>
                    <div className="relative flex">
                        <button
                            type="button"
                            onClick={isActive ? stopConnection : startConnection}
                            className={`btn-quiet w-full py-2.5 ${isActive ? 'px-4 !border-signal/40 !text-foreground' : 'pl-4 pr-10'}`}
                        >
                            {isActive ? (isConnected ? "Stop Live" : "Connecting…") : "Live Connect"}
                            {isConnected && <span className="relative flex h-2 w-2 ml-1"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-signal opacity-60"></span><span className="relative inline-flex rounded-full h-2 w-2 bg-signal"></span></span>}
                        </button>

                        {!isActive && <LiveHelpPopover />}
                    </div>
                    {isConnected && bridge?.exec && (
                        <button
                            type="button"
                            onClick={rerun}
                            className="btn-quiet col-span-2"
                        >
                            <RefreshCw className="h-3.5 w-3.5" />
                            Rerun program{bridge.exited ? "" : " (restart)"}
                        </button>
                    )}
                    {isConnected && bridge && (
                        <p className="col-span-2 text-center font-mono text-[11px] text-subtle-foreground">
                            Bridge v{bridge.version ?? "?"} · {bridge.exec ? "running your program" : "reading stdin"}
                            {bridge.exited ? ` · exited${bridge.exitCode !== undefined && bridge.exitCode !== null ? ` (code ${bridge.exitCode})` : ""}` : ""}
                        </p>
                    )}
                    {hasOutput && !isActive && (
                        <button
                            type="button"
                            onClick={handleShare}
                            disabled={isSharing}
                            className="btn-quiet"
                        >
                            <Share className="h-3.5 w-3.5" />
                            {isSharing ? "Sharing…" : "Share Snapshot"}
                        </button>
                    )}
                    <button
                        type="button"
                        onClick={() => navigate("/hub")}
                        className={`btn-quiet ${!(hasOutput && !isActive) ? 'col-span-2' : ''}`}
                    >
                        {hasCommand ? "Share an edge case" : "Test an edge case"}
                    </button>
                </div>
            </div>
        </section>
    )
}
