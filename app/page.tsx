import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { SignInButton, SignUpButton, SignedOut } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";

export default async function Home() {
  const { userId } = await auth();

  // Redirect authenticated users to chat
  if (userId) {
    redirect("/chat");
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-16 text-center">
        <div className="flex justify-center mb-8">
          <Logo size="lg" />
        </div>

        <h1 className="text-5xl font-extrabold text-foreground sm:text-6xl mb-6">
          Ask Your Revenue
          <span className="text-primary"> Anything</span>
        </h1>

        <p className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto">
          Connect your Stripe account and get AI-powered insights about your
          business. Ask questions in plain English.
        </p>

        <div className="flex justify-center space-x-4 mb-16">
          <SignedOut>
            <SignUpButton>
              <Button size="lg" className="text-lg px-8 py-4">
                Get Started Free
              </Button>
            </SignUpButton>
            <SignInButton>
              <Button variant="outline" size="lg" className="text-lg px-8 py-4">
                Sign In
              </Button>
            </SignInButton>
          </SignedOut>
        </div>

        {/* Example Questions Preview */}
        <div className="bg-card/80 backdrop-blur rounded-2xl p-8 shadow-xl border border-border">
          <h3 className="text-lg font-semibold text-card-foreground mb-6">
            Example Questions
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
            {[
              "What's my MRR this month?",
              "Who are my top customers?",
              "Show me failed payments",
              "What's my churn rate?",
            ].map((question) => (
              <div
                key={question}
                className="bg-muted rounded-lg p-3 text-left"
              >
                <span className="text-muted-foreground">&quot;{question}&quot;</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
