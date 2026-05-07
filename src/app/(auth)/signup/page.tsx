import Link from "next/link";
import { AuthForm } from "@/components/auth/AuthForm";

export default function SignupPage() {
  return (
    <div className="w-full max-w-md">
      <AuthForm mode="signup" />
      <p className="mt-4 text-center text-sm text-slate-400">
        Already have an account?{" "}
        <Link className="text-cyan-300 hover:text-cyan-200" href="/login">
          Sign in
        </Link>
      </p>
    </div>
  );
}
