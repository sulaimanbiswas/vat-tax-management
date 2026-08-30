import LoginForm from "./components/login-form";
import SiteLegalNotice from "@/components/site/site-legal-notice";
import { LockKeyhole } from "lucide-react";

export const metadata = {
  title: "Secure sign in",
  description: "Sign in to your VATTax compliance workspace.",
};

const Login = () => {
  return (
    <div className="w-full">
      <div className="mb-10">
        <div className="mb-6 flex items-center gap-3 text-[10px] font-semibold tracking-[0.18em] text-[#168d62] uppercase">
          <span className="grid size-7 place-items-center border border-[#168d62]/25 bg-[#168d62]/8">
            <LockKeyhole className="size-3.5" />
          </span>
          Secure workspace
        </div>
        <h1 className="text-[clamp(2.6rem,5vw,4.5rem)] leading-[0.94] font-semibold tracking-[-0.06em] text-[#102018]">
          Welcome back.
        </h1>
        <p className="mt-5 max-w-sm text-[15px] leading-6 text-[#64716a]">
          Sign in to continue managing your organization&apos;s VAT, VDS and TDS
          operations.
        </p>
      </div>

      <LoginForm />

      <div className="mt-8 border-t border-[#122019]/12 pt-6">
        <SiteLegalNotice />
      </div>
    </div>
  );
};

export default Login;
