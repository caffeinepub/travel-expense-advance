import { Button } from "@/components/ui/button";
import { CheckCircle, Clock, Plane, Shield } from "lucide-react";
import { Loader2 } from "lucide-react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

export function LoginPage() {
  const { login, isLoggingIn } = useInternetIdentity();

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="bg-card border-b border-border px-6 py-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-teal rounded-lg flex items-center justify-center">
            <Plane className="w-4 h-4 text-white" />
          </div>
          <span className="text-lg font-bold text-navy tracking-tight">
            TravelPay
          </span>
        </div>
      </header>

      {/* Main */}
      <main className="flex-1 flex items-center justify-center px-4">
        <div className="w-full max-w-md">
          <div className="bg-card rounded-xl border border-border shadow-card-lg p-8 text-center">
            {/* Logo */}
            <div className="flex justify-center mb-6">
              <div className="w-16 h-16 bg-teal/10 rounded-2xl flex items-center justify-center">
                <Plane className="w-8 h-8 text-teal" />
              </div>
            </div>

            <h1 className="text-2xl font-bold text-foreground mb-2">
              Welcome to TravelPay
            </h1>
            <p className="text-muted-foreground text-sm mb-8">
              Manage your travel expense advances with ease. Sign in to access
              your dashboard.
            </p>

            <Button
              onClick={login}
              disabled={isLoggingIn}
              className="w-full bg-navy text-white hover:bg-navy/90 h-11 font-medium"
              data-ocid="login.primary_button"
            >
              {isLoggingIn ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Signing in...
                </>
              ) : (
                "Sign In"
              )}
            </Button>

            {/* Features */}
            <div className="mt-8 grid grid-cols-1 gap-3 text-left">
              {[
                {
                  icon: CheckCircle,
                  text: "Submit travel advance requests instantly",
                },
                {
                  icon: Clock,
                  text: "Track approval status in real-time",
                },
                {
                  icon: Shield,
                  text: "Secure and decentralized on ICP",
                },
              ].map(({ icon: Icon, text }) => (
                <div key={text} className="flex items-center gap-3">
                  <Icon className="w-4 h-4 text-teal flex-shrink-0" />
                  <span className="text-sm text-muted-foreground">{text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="text-center py-4 text-xs text-muted-foreground border-t border-border">
        © {new Date().getFullYear()}. Built with love using{" "}
        <a
          href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-teal hover:underline"
        >
          caffeine.ai
        </a>
      </footer>
    </div>
  );
}
