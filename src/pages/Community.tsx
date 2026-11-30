import { motion, Variants } from "motion/react";
import { Github, Users as UsersIcon, Heart, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { BackButton } from "@/components/Codexion/BackButton";
import Users from "@/assets/users.json";
import { UserReadme } from "@/types/user";
import Header from "@/components/Codexion/Header";
import Footer from "@/components/Codexion/Footer";

/** "https://github.com/owner/repo" -> "repo" (the project that links to the visualizer). */
function repoName(url: string | undefined): string | null {
  if (!url) return null;
  try {
    const [, repo] = new URL(url).pathname.split("/").filter(Boolean);
    return repo ?? null;
  } catch {
    return null;
  }
}

export default function Community() {
  const userList = Users as UserReadme[];

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.025,
      },
    },
  };

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 6 },
    show: { opacity: 1, y: 0, transition: { duration: 0.25, ease: [0.16, 1, 0.3, 1] } },
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <div className="relative max-w-6xl mx-auto px-6 py-12 pt-24">
        <header className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-8">
          <div className="flex flex-col gap-6">
            <div className="-ml-4">
              <BackButton />
            </div>

            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <div className="flex items-center gap-3 mb-4 flex-wrap">
                <Badge variant="outline" className="border-border bg-white/[0.03] text-muted-foreground gap-1.5">
                  <Heart className="w-3 h-3 fill-current" />
                  {userList.length} supporters
                </Badge>
              </div>
              <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-foreground mb-4">
                Community
              </h1>
              <p className="text-lg text-muted-foreground max-w-2xl leading-relaxed">
                A massive thank you to all the amazing 42 students who have added Codexion to their project's README. Your support keeps this project alive and growing.
              </p>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="w-full max-w-md"
          >
            <Card className="w-full bg-card backdrop-blur-sm border-border shadow-none rounded-[10px] text-foreground">
              <CardHeader className="pb-6">
                <CardTitle className="text-base flex items-center gap-2">
                  <Github className="w-4 h-4 text-muted-foreground" />
                  Want to be on this wall?
                </CardTitle>
                <CardDescription className="text-sm text-muted-foreground leading-relaxed mt-2">
                  Add a link to the Codexion Visualizer in your project's README, and you'll automatically be added here (updates every 24h).
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  asChild
                  className="w-full rounded-md bg-white text-black hover:bg-white/85 hover:text-black font-semibold text-[13px] h-10"
                >
                  <a
                    href="https://github.com/0xS4cha/codexion_visualizer"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center"
                  >
                    <Github className="w-4 h-4 mr-2" />
                    View Repository
                  </a>
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        </header>

        <div className="mb-4 flex items-baseline justify-between gap-4">
          <h2 className="eyebrow">Wall of supporters</h2>
          <span className="font-mono text-xs text-subtle-foreground tabular-nums">{userList.length} repos</span>
        </div>
        <motion.ul
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 min-[420px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2"
        >
          {userList.map((user) => {
            const repo = repoName(user.url);
            return (
              <motion.li key={user.username} variants={itemVariants}>
                <a
                  href={user.url || `https://github.com/${user.username}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group panel flex items-center gap-3 px-3.5 py-3 transition-colors hover:border-white/20 hover:bg-white/[0.04]"
                >
                  <Avatar className="h-9 w-9 shrink-0 border border-border">
                    <AvatarImage src={user.avatar_url} alt="" loading="lazy" />
                    <AvatarFallback className="bg-secondary text-xs text-muted-foreground">
                      {user.username?.slice(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-medium text-foreground">@{user.username}</span>
                    <span className="block truncate font-mono text-[11px] text-subtle-foreground group-hover:text-muted-foreground transition-colors">
                      {repo ?? "github profile"}
                    </span>
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-subtle-foreground opacity-0 transition-all group-hover:opacity-100 group-hover:text-foreground" />
                </a>
              </motion.li>
            );
          })}
        </motion.ul>

        {userList.length === 0 && (
          <div className="py-20 text-center flex flex-col items-center justify-center border border-dashed border-white/10 rounded-xl bg-card backdrop-blur-sm">
            <UsersIcon className="w-8 h-8 text-subtle-foreground mb-4" />
            <p className="text-muted-foreground font-medium">No supporters found yet.</p>
            <p className="text-subtle-foreground text-sm mt-1">Be the first to add Codexion to your README!</p>
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}
