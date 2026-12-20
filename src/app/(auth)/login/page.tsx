import { LockKeyhole } from "lucide-react";
import { redirect } from "next/navigation";
import SiteLegalNotice from "@/components/site/site-legal-notice";
import { hasActiveSession } from "@/modules/auth/auth-session";
import LoginForm from "./components/login-form";

export const metadata = {
  title: { absolute: "Sign in | VDS & TDS Management" },
  description:
    "Sign in to the YKK Bangladesh VDS and TDS management workspace.",
};

export default async function Login() {
  if (await hasActiveSession()) redirect("/dashboard");

  return (
    <>
      <div className="mb-7">
        <span className="mb-5 grid size-11 place-items-center rounded-xl bg-[#e7f0fc] text-[#004aa5]">
          <LockKeyhole className="size-5" aria-hidden="true" />
        </span>
        <h1 className="text-[clamp(2.1rem,4vw,2.8rem)] leading-tight font-semibold tracking-[-0.055em]">
          Sign in
        </h1>
        <p className="mt-2 text-sm leading-6 text-[#4e627a] sm:text-base">
          Use your assigned account to access the VDS and TDS management
          workspace.
        </p>
      </div>

      <LoginForm />
      <div className="[&>p]:text-[#4e627a]">
        <SiteLegalNotice />
      </div>
    </>
  );
}
