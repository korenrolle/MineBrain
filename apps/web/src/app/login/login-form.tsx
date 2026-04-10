"use client";

export function LoginForm({
  action,
}: {
  action: (formData: FormData) => Promise<void>;
}) {
  return (
    <form action={action} className="space-y-4">
      <div>
        <label htmlFor="email" className="mb-1 block text-sm text-gray-400">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          className="input w-full"
          placeholder="admin@minebrain.local"
        />
      </div>
      <div>
        <label
          htmlFor="password"
          className="mb-1 block text-sm text-gray-400"
        >
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          className="input w-full"
          placeholder="••••••••"
        />
      </div>
      <button type="submit" className="btn-primary w-full">
        Sign In
      </button>
    </form>
  );
}
