"use client";

import { Button } from "@/components/ui/button";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { AtSignIcon } from "lucide-react";

const LoginForm = () => {
    return (
        <div>
            <form className="space-y-2">
                <p className="text-start text-muted-foreground text-xs">
                    Enter your email address to sign in or create an account
                </p>

                <InputGroup>
                    <InputGroupInput
                        placeholder="your.email@example.com"
                        type="email"
                    />
                    <InputGroupAddon align="inline-start">
                        <AtSignIcon
                        />
                    </InputGroupAddon>
                </InputGroup>

                <Button className="w-full" type="button">
                    Continue With Email
                </Button>
            </form>
        </div>
    );
};

export default LoginForm;