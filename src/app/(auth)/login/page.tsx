import Link from "next/link";
import { AuthForm } from "@/components/auth/AuthForm";

export default function LoginPage() {
  return (
    <div className="w-full max-w-md">
      <AuthForm mode="login" />
      <p className="mt-4 text-center text-sm text-slate-400">
        New to Medimate?{" "}
        <Link className="text-cyan-300 hover:text-cyan-200" href="/signup">
          Create an account
        </Link>
      </p>
    </div>
  );
}
