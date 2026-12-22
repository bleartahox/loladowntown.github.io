import { LoginForm } from "./LoginForm";
import { Logo } from "@/components/brand/Logo";

export const metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return (
    <main className="grid min-h-screen md:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-lola md:block" aria-hidden="true">
        <div className="absolute inset-0 opacity-25" style={{ backgroundImage: "repeating-radial-gradient(circle at 50% 50%, transparent 0 22px, #151513 22px 23px)" }} />
        <div className="absolute bottom-10 left-10 font-display text-[120px] italic leading-none">lola.</div>
      </div>
      <div className="grid content-center gap-8 px-6 py-16 md:px-16">
        <Logo className="h-12 w-auto" />
        <div>
          <h1 className="font-serif text-[44px] leading-none">Staff dashboard</h1>
          <p className="mt-3 text-ink/70">Sign in with the account the owner created for you.</p>
        </div>
        {error === "forbidden" && (
          <p role="alert" className="border-l-4 border-[#b3261e] bg-[#fbe9e7] px-4 py-3 font-semibold text-[#5c0f0b]">
            This account doesn&apos;t have dashboard access.
          </p>
        )}
        <LoginForm />
      </div>
    </main>
  );
}
