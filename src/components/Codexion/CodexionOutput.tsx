import { useMemo, useRef, useState } from "react";
import { Upload, Download, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useAppSelector, useAppDispatch } from '@/store/hooks';
import { setCommand, setOutput } from "@/store/features/inputSlice";
import { downloadBlob } from "@/lib/exporters";
import { splitImportedLog } from "@/lib/importLog";

const MAX_FILE_BYTES = 50 * 1024 * 1024;

export default function CodexionOutput() {
    const output = useAppSelector((state) => state.user_input.output);
    const command = useAppSelector((state) => state.user_input.command);
    const dispatch = useAppDispatch();
    const [isDragging, setIsDragging] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const text = useMemo(() => output.join('\n'), [output]);
    const lineCount = useMemo(() => output.filter((l) => l.trim() !== "").length, [output]);

    const importFile = async (file: File) => {
        if (file.size > MAX_FILE_BYTES) {
            toast.error("File is too large (max 50 MB).");
            return;
        }
        try {
            const content = await file.text();
            const { command: importedCommand, lines } = splitImportedLog(content);
            if (importedCommand) dispatch(setCommand(importedCommand));
            dispatch(setOutput(lines));
            toast.success(`Imported ${lines.length} lines from ${file.name}${importedCommand ? " (command detected)" : ""}.`);
        } catch {
            toast.error("Could not read this file.");
        }
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        const file = e.dataTransfer.files?.[0];
        if (file) importFile(file);
    };

    const iconButton = "icon-btn";

    return (
        <section className="panel flex flex-col" aria-labelledby="logs-title">
            <div className="panel-header">
                <div className="flex flex-col gap-0.5">
                    <span className="eyebrow">02 · Output</span>
                    <h2 id="logs-title" className="panel-title flex items-baseline gap-2">
                        Logs
                        <span className="font-mono text-xs font-normal text-subtle-foreground tabular-nums">
                            {lineCount > 0 ? `${lineCount.toLocaleString()} lines` : "paste, drop or import"}
                        </span>
                    </h2>
                </div>
                <div className="flex items-center gap-0.5 -mr-1.5">
                        <button type="button" className={iconButton} onClick={() => fileInputRef.current?.click()} title="Import a log file" aria-label="Import a log file">
                            <Upload className="h-3.5 w-3.5" />
                        </button>
                        {lineCount > 0 && (
                            <>
                                <button
                                    type="button"
                                    className={iconButton}
                                    onClick={() => downloadBlob((command ? `${command}\n` : "") + text + "\n", "codexion.log", "text/plain")}
                                    title="Download the log"
                                    aria-label="Download the log"
                                >
                                    <Download className="h-3.5 w-3.5" />
                                </button>
                                <button type="button" className={iconButton} onClick={() => dispatch(setOutput([]))} title="Clear the log" aria-label="Clear the log">
                                    <Trash2 className="h-3.5 w-3.5" />
                                </button>
                            </>
                        )}
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept=".txt,.log,text/plain"
                            className="hidden"
                            onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) importFile(file);
                                e.target.value = "";
                            }}
                        />
                </div>
            </div>
            <div className="p-5">
                <div
                    className="relative"
                    onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={handleDrop}
                >
                    <textarea
                        value={text}
                        onChange={(e) => dispatch(setOutput(e.target.value ? e.target.value.split('\n') : []))}
                        placeholder={`0 2 has taken a dongle
0 2 is compiling
4 2 is debugging
5 2 is refactoring
...`}
                        className="field min-h-[180px] resize-y px-3.5 py-3 leading-relaxed"
                        spellCheck={false}
                        aria-label="Codexion log output"
                    />
                    {isDragging && (
                        <div className="pointer-events-none absolute inset-0 flex items-center justify-center rounded-md border border-dashed border-white/40 bg-background/85 text-sm font-medium text-foreground">
                            Drop your log file here
                        </div>
                    )}
                </div>
            </div>
        </section>
    )
}
