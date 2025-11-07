import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Sparkles, Zap, Brain, Clock, Users, TrendingUp } from "lucide-react";
import heroImage from "@assets/generated_images/Modern_workspace_hero_background_a7ce653a.png";

export default function Landing() {
  return (
    <div className="min-h-screen">
      <div
        className="relative h-screen bg-cover bg-center flex items-center justify-center"
        style={{
          backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.6), rgba(0, 0, 0, 0.6)), url(${heroImage})`,
        }}
      >
        <div className="text-center px-8 max-w-4xl">
          <div className="mb-6 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 backdrop-blur-sm border border-primary/20">
            <Sparkles className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium text-white">AI-Powered Productivity Platform</span>
          </div>
          
          <h1 className="text-5xl md:text-6xl font-bold text-white mb-6">
            Work Reimagined
          </h1>
          
          <p className="text-xl md:text-2xl text-white/90 mb-8">
            Automate the boring. Amplify the brilliant.
          </p>
          
          <p className="text-lg text-white/80 mb-12 max-w-2xl mx-auto">
            Eliminate busy work with AI task intelligence, meeting summaries, and smart automation. 
            Reduce admin time by 30-50% and focus on what truly matters.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              size="lg"
              onClick={() => window.location.href = "/api/login"}
              className="text-lg px-8 py-6"
              data-testid="button-login"
            >
              Get Started
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="text-lg px-8 py-6 bg-white/10 backdrop-blur-sm border-white/20 text-white hover:bg-white/20"
              data-testid="button-learn-more"
            >
              Learn More
            </Button>
          </div>
        </div>
      </div>

      <div className="py-20 px-8 bg-background">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4">Why Work Reimagined?</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Modern work is drowning in admin tasks. We use AI to eliminate the overhead and amplify your impact.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <Card className="p-6">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <Brain className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-3">AI Task Intelligence</h3>
              <p className="text-muted-foreground">
                Smart prioritization, automatic task creation from natural language, and AI-powered planning for your day.
              </p>
            </Card>

            <Card className="p-6">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <Zap className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-3">Meeting Copilot</h3>
              <p className="text-muted-foreground">
                Extract action items, decisions, and risks from meeting notes. Auto-create tasks with suggested owners.
              </p>
            </Card>

            <Card className="p-6">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <Sparkles className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-3">Smart Documents</h3>
              <p className="text-muted-foreground">
                Convert messy notes, chats, and voice memos into structured tasks and actionable knowledge.
              </p>
            </Card>

            <Card className="p-6">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <Clock className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-3">Time Saved</h3>
              <p className="text-muted-foreground">
                Reduce admin work by 30-50%. Track productivity gains and see exactly how much time AI saves you.
              </p>
            </Card>

            <Card className="p-6">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <Users className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-3">Team Collaboration</h3>
              <p className="text-muted-foreground">
                Share workspaces, delegate tasks with AI reasoning, and keep your team synchronized in real-time.
              </p>
            </Card>

            <Card className="p-6">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <TrendingUp className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-3">Productivity Analytics</h3>
              <p className="text-muted-foreground">
                Measure task completion rates, track workflow improvements, and optimize team performance.
              </p>
            </Card>
          </div>
        </div>
      </div>

      <div className="py-20 px-8 bg-card">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-6">Ready to remove the work from work?</h2>
          <p className="text-lg text-muted-foreground mb-8">
            Join thousands of professionals who are already working smarter with AI.
          </p>
          <Button
            size="lg"
            onClick={() => window.location.href = "/api/login"}
            className="text-lg px-8 py-6"
            data-testid="button-cta-login"
          >
            <Sparkles className="w-5 h-5 mr-2" />
            Start Free Today
          </Button>
        </div>
      </div>
    </div>
  );
}
