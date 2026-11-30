import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";

export function BackButton() {
  const navigate = useNavigate();
  return (
    <Button
      variant="ghost"
      onClick={() => navigate("/")}
      className="h-8 w-fit px-3 text-[13px] text-muted-foreground hover:text-foreground hover:bg-white/[0.04] group"
    >
      <ArrowLeft className="w-3.5 h-3.5 mr-1.5 transition-transform group-hover:-translate-x-1" />
      Back to Visualizer
    </Button>
  );
}
