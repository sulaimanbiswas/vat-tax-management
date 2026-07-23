import { CalculatorIcon, CalendarIcon, CreditCardIcon, Search, SettingsIcon, SmileIcon, UserIcon } from "lucide-react"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import { cn } from "@/lib/utils"
import { Kbd } from "@/components/ui/kbd"
import { useEffect, useState } from "react"
import { Command, CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandSeparator, CommandShortcut } from "@/components/ui/command"

export function SearchForm({ className }: { className?: string }) {
    const [open, setOpen] = useState(false)

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
                e.preventDefault()
                setOpen((open) => !open)
            }
        }

        document.addEventListener("keydown", handleKeyDown)

        return () => document.removeEventListener("keydown", handleKeyDown)
    }, [])

    return (
        <>
            <div className={cn("flex w-full items-center gap-2", className)} onClick={() => setOpen(true)}>
                <InputGroup className="w-full border-dashed has-[[data-slot=input-group-control]:focus-visible]:ring-1 cursor-pointer" >
                    <InputGroupInput placeholder="Search..." readOnly />
                    <InputGroupAddon>
                        <Search />
                    </InputGroupAddon>
                    <InputGroupAddon align="inline-end">
                        <Kbd>Ctrl+K</Kbd>
                    </InputGroupAddon>
                </InputGroup>
            </div>
            <CommandDialog open={open} onOpenChange={setOpen}>
                <Command>
                    <CommandInput placeholder="Type a command or search..." />
                    <CommandList>
                        <CommandEmpty>No results found.</CommandEmpty>
                        <CommandGroup heading="Suggestions">
                            <CommandItem>
                                <CalendarIcon />
                                <span>Calendar</span>
                            </CommandItem>
                            <CommandItem>
                                <SmileIcon />
                                <span>Search Emoji</span>
                            </CommandItem>
                            <CommandItem>
                                <CalculatorIcon />
                                <span>Calculator</span>
                            </CommandItem>
                        </CommandGroup>
                        <CommandSeparator />
                        <CommandGroup heading="Settings">
                            <CommandItem>
                                <UserIcon />
                                <span>Profile</span>
                                <CommandShortcut>⌘P</CommandShortcut>
                            </CommandItem>
                            <CommandItem>
                                <CreditCardIcon />
                                <span>Billing</span>
                                <CommandShortcut>⌘B</CommandShortcut>
                            </CommandItem>
                            <CommandItem>
                                <SettingsIcon />
                                <span>Settings</span>
                                <CommandShortcut>⌘S</CommandShortcut>
                            </CommandItem>
                        </CommandGroup>
                    </CommandList>
                </Command>
            </CommandDialog>
        </>
    )
}
