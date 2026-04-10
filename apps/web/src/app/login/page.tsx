import { redirect } from "next/navigation";
import { getSession, authenticate } from "@/lib/auth";
import { LoginForm } from "./login-form";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const session = await getSession();
  if (session) redirect("/dashboard");

  const { error } = await searchParams;

  async function loginAction(formData: FormData) {
    "use server";
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;
    const result = await authenticate(email, password);
    if (result.success) redirect("/dashboard");
    redirect("/login?error=invalid");
  }

  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="w-full max-w-md">
        <div className="card">
          <div className="mb-8 text-center">
            <h1 className="text-2xl font-bold text-white">MineBrain</h1>
            <p className="mt-2 text-sm text-gray-400">
              Mining Command Center
            </p>
          </div>
          {error && (
            <div className="mb-4 rounded-lg border border-red-800 bg-red-900/20 p-3 text-sm text-red-400">
              Invalid email or password.
            </div>
          )}
          <LoginForm action={loginAction} />
        </div>
      </div>
    </div>
  );
}
