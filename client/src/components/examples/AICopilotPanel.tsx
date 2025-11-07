import { useState } from "react";
import { AICopilotPanel } from "../ai-copilot-panel";
import { Button } from "@/components/ui/button";

export default function AICopilotPanelExample() {
  const [isOpen, setIsOpen] = useState(true);

  return (
    <div className="relative h-screen">
      <div className="p-6">
        <Button onClick={() => setIsOpen(true)}>Open AI Copilot</Button>
      </div>
      <AICopilotPanel isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </div>
  );
}
