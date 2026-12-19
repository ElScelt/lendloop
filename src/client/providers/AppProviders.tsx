// All app-wide providers in the order they need each other: Clerk -> Convex -> toasts.
import { ClerkProvider } from "@clerk/nextjs";
import { ToastProvider } from "@/client/components/ui/Toaster";
import { ConvexClientProvider } from "./ConvexClientProvider";

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider>
      <ConvexClientProvider>
        <ToastProvider>{children}</ToastProvider>
      </ConvexClientProvider>
    </ClerkProvider>
  );
}
