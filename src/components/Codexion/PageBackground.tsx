import ShapeGrid from "@/components/ui/Backgrounds/ShapeGrid/ShapeGrid";

/** Shared monochrome grid backdrop used by every full-page route. */
export default function PageBackground() {
  return (
    <>
      <div className="fixed inset-0 -z-10 bg-background opacity-60" aria-hidden>
        <ShapeGrid
          speed={0.2}
          squareSize={48}
          direction="diagonal"
          borderColor="#1c1c21"
          hoverFillColor="#18181b"
          shape="square"
          hoverTrailAmount={0}
        />
      </div>
      <div
        className="fixed inset-0 -z-10 bg-radial-[ellipse_at_top,transparent_0%,var(--background)_75%] pointer-events-none"
        aria-hidden
      />
    </>
  );
}
