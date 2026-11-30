import { motion } from "motion/react";
import { BackButton } from "@/components/Codexion/BackButton";
import { terms } from "@/config/terms";
import Header from "@/components/Codexion/Header";
import Footer from "@/components/Codexion/Footer";

export default function Terms() {
  return (
    <div className="min-h-screen bg-background text-white/90  ">
      <Header />
      <div className="relative max-w-4xl mx-auto px-6 py-12 pt-24">
        <header className="mb-12 flex flex-col gap-6">
          <div className="-ml-4">
            <BackButton />
          </div>

          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <p className="eyebrow mb-3">Legal</p>
            <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-foreground mb-4">
              Terms of Service
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl leading-relaxed">
              Guidelines and rules for using the Codexion Visualizer platform, a 42 school student project.
            </p>
          </motion.div>
        </header>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="space-y-12 pb-24 text-white/80"
        >
          {terms.map((u) => (
            <section>
              <div className="flex items-center gap-3 mb-4">
                <h2 className="flex items-baseline gap-3 text-xl font-semibold tracking-tight text-foreground"><span className="font-mono text-sm font-normal text-subtle-foreground">{String(u.id).padStart(2, "0")}</span>{u.title}</h2>
              </div>
              <p className="text-lg leading-relaxed text-white/60">
                {u.content}
              </p>
            </section>
          ))}
        </motion.div>
      </div>
      <Footer />
    </div>
  );
}
