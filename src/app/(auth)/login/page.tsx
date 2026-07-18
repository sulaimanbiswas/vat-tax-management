import Link from "next/link";
import LoginForm from "./login-form";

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

            <p className="mt-8 text-muted-foreground text-sm">
                By clicking continue, you agree to our {" "}
                <Link
                    className="underline underline-offset-4 hover:text-primary"
                    href="#"
                >
                    Terms of Service
                </Link>
                {" "} and {" "}
                <Link
                    className="underline underline-offset-4 hover:text-primary"
                    href="#"
                >
                    Privacy Policy
                </Link>
                .
            </p>
        </div>
    );
};

export default Login;