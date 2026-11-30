import { motion } from "motion/react";
import { Link } from "react-router-dom";
import PageBackground from "@/components/Codexion/PageBackground";
import Header from "@/components/Codexion/Header";
import { HomeIcon } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col overflow-hidden">
      <PageBackground />
      <Header />

      <main className="flex flex-1 items-center justify-center px-4 pt-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="panel flex w-full max-w-md flex-col items-center justify-center px-8 py-12 text-center"
        >
          <motion.div
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            transition={{
              type: "spring",
              stiffness: 260,
              damping: 20,
              delay: 0.1,
            }}
            className="mb-6 flex items-center justify-center"
          >
            <span className="font-mono text-6xl font-medium tracking-tighter text-foreground">404</span>
          </motion.div>

          <h1 className="mb-2 text-xl font-semibold tracking-tight text-foreground">
            Page Not Found
          </h1>
          <p className="mb-8 text-sm leading-relaxed text-muted-foreground">
            The page you are looking for doesn't exist or has been moved.
          </p>

          <Link
            to="/"
            className="btn-signal px-5"
          >
            <HomeIcon className="h-4 w-4" />
            Back to Home
          </Link>
        </motion.div>
      </main>
    </div>
  );
}