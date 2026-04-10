import { redirect } from "next/navigation";
import { getSession, authenticate } from "@/lib/auth";
import { LoginForm } from "./login-form";

export default async function LoginPage() {
  const session = await getSession();
  if (session) redirect("/dashboard");

  async function loginAction(formData: FormData) {
    "use server";
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;
    const result = await authenticate(email, password);
    if (result.success) redirect("/dashboard");
    // On failure, redirect back with error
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
          <LoginForm action={loginAction} />
        </div>
      </div>
    </div>
  );
}
