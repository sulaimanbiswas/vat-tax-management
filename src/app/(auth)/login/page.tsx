import LoginForm from "./components/login-form";
import SiteLegalNotice from "@/components/site/site-legal-notice";

export const metadata = {
  title: "Login",
  description: "Login to your account",
};

const Login = () => {
  return (
    <div className="mx-auto space-y-4 sm:w-sm">
      {/* <Logo className="h-4.5 lg:hidden" /> */}
      <div className="flex flex-col space-y-1">
        <h1 className="font-bold text-2xl tracking-wide">
          Login to your account
        </h1>
        <p className="text-base text-muted-foreground">
          Enter your login details below to access your account.
        </p>
      </div>
      <LoginForm />

      <SiteLegalNotice />
    </div>
  );
};

export default Login;
