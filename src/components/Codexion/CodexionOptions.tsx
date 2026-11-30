import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useAppSelector, useAppDispatch } from '@/store/hooks';
import { setInstantAction, setDongleCooldown, setLiveUrl, DEFAULT_LIVE_URL } from "@/store/features/settingsSlice";

export default function CodexionOptions() {
  const padding = useAppSelector((state) => state.settings.instantActionPadding);
  const dongleCooldown = useAppSelector((state) => state.settings.dongleCooldown);
  const liveUrl = useAppSelector((state) => state.settings.liveUrl);
  const liveUrlValid = /^wss?:\/\/[^\s]+$/.test(liveUrl);
  const dispatch = useAppDispatch();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <section className="panel flex flex-col">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        className="group flex w-full items-center justify-between gap-3 rounded-[10px] px-5 py-3.5 text-left"
      >
        <span className="flex flex-col gap-0.5">
          <span className="eyebrow">03 · Tuning</span>
          <span className="panel-title">Simulation settings</span>
        </span>

        <motion.div
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.3, ease: "easeInOut" }}
          className="text-subtle-foreground group-hover:text-foreground transition-colors"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="6 9 12 15 18 9"></polyline>
          </svg>
        </motion.div>
      </button>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="flex flex-col divide-y divide-border border-t border-border">

              <div className="flex flex-col gap-2.5 px-5 py-4">
                <div className="flex items-center justify-between">
                  <span className="eyebrow">
                    Action Padding
                  </span>
                  <span className="min-w-[3rem] text-right font-mono text-[13px] tabular-nums text-foreground">
                    {padding}
                  </span>
                </div>
                <div className="flex mt-1 items-center">
                  <input
                    type="range"
                    min="0"
                    max="10"
                    step="1"
                    value={padding}
                    onChange={(e) => dispatch(setInstantAction(Number(e.target.value)))}
                    className="w-full cursor-pointer accent-signal"
                  />
                </div>

                <p className="text-xs leading-relaxed text-subtle-foreground">
                  Adjusts the visual width of instant actions on the timeline.
                </p>
              </div>

              <div className="flex flex-col gap-2.5 px-5 py-4">
                <div className="flex items-center justify-between">
                  <span className="eyebrow">
                    Dongle Cooldown
                  </span>
                  <span className="min-w-[3rem] text-right font-mono text-[13px] tabular-nums text-foreground">
                    {dongleCooldown}ms
                  </span>
                </div>
                <div className="flex mt-1 items-center">
                  <input
                    type="range"
                    min="0"
                    max="1000"
                    step="10"
                    value={dongleCooldown}
                    onChange={(e) => dispatch(setDongleCooldown(Number(e.target.value)))}
                    className="w-full cursor-pointer accent-signal"
                  />
                </div>

                <p className="text-xs leading-relaxed text-subtle-foreground">
                  Used when the command does not set a dongle cooldown.
                </p>
              </div>

              <div className="flex flex-col gap-2.5 px-5 py-4">
                <div className="flex items-center justify-between">
                  <span className="eyebrow">
                    Live Bridge URL
                  </span>
                  {liveUrl !== DEFAULT_LIVE_URL && (
                    <button type="button" onClick={() => dispatch(setLiveUrl(DEFAULT_LIVE_URL))} className="text-xs text-muted-foreground hover:text-foreground">
                      Reset
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  value={liveUrl}
                  onChange={(e) => dispatch(setLiveUrl(e.target.value.trim()))}
                  spellCheck={false}
                  aria-invalid={!liveUrlValid}
                  className={`field h-9 px-3 text-xs ${liveUrlValid ? "" : "!border-destructive/60"}`}
                  aria-label="Live bridge WebSocket URL"
                />
                <p className="text-xs leading-relaxed text-subtle-foreground">
                  WebSocket address of codexion_live (use --port / --host on the bridge to change it).
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
