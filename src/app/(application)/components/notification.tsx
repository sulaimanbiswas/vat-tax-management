import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { Bell, XCircle, AlertTriangle, CheckCircle2, Info } from "lucide-react";

interface INotification {
  id: number;
  type: "error" | "warning" | "success" | "info";
  time: string;
  category: string;
  message: string;
  isRead: boolean;
}

const notifications: INotification[] | null = [
  {
    id: 1,
    type: "error",
    time: "8 min ago",
    category: "Deployments",
    message: "build failed on production - container exited with code 137.",
    isRead: false,
  },
  {
    id: 2,
    type: "warning",
    time: "34 min ago",
    category: "Compute",
    message: "CPU usage on worker-03 exceeded 90% for the last 15 minutes.",
    isRead: false,
  },
  {
    id: 3,
    type: "success",
    time: "1 hr ago",
    category: "Deployments",
    message: "v2.4.1 rolled out to staging with all health checks passed.",
    isRead: false,
  },
  {
    id: 4,
    type: "error",
    time: "3 hr ago",
    category: "API Keys",
    message: "production key sk_live_***f3a expires in 48 hours.",
    isRead: true,
  },
  {
    id: 5,
    type: "info",
    time: "Yesterday",
    category: "Integrations",
    message: "Datadog connected successfully and is now receiving metrics.",
    isRead: true,
  },
  {
    id: 6,
    type: "warning",
    time: "Yesterday",
    category: "Storage",
    message: "database primary is at 87% disk capacity - consider scaling up.",
    isRead: true,
  },
];

const Notification = () => {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon-lg"
          className="relative hover:bg-transparent focus:bg-transparent data-[state=open]:bg-transparent"
        >
          <Bell className="text-muted-foreground" />
          <span className="absolute top-2 right-2.5 flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75"></span>
            <span className="border-background relative inline-flex h-2 w-2 rounded-full border bg-red-500"></span>
          </span>
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        className="border-border/40 w-screen max-w-100 overflow-hidden p-0 shadow-2xl"
      >
        <div className="bg-muted/20 border-border/40 flex items-center justify-between border-b px-5 py-3.5">
          <span className="text-foreground text-sm font-semibold tracking-tight">
            Notifications
          </span>
          <button className="text-muted-foreground hover:text-foreground text-xs font-medium transition-colors duration-200">
            Mark all as read
          </button>
        </div>

        <ScrollArea className="max-h-105 overflow-y-auto p-2">
          {notifications?.length > 0 ? (
            notifications.map((item, index) => (
              <DropdownMenuItem
                key={index}
                className={cn(
                  "group border-border/60 hover:bg-muted/40 focus:bg-muted/40 m-2 flex cursor-pointer items-center gap-4 border px-5 py-2 transition-all duration-200 ease-in-out",
                  item.isRead ? "bg-transparent" : "bg-muted/60",
                )}
              >
                <div className="mt-0.5 shrink-0 transition-transform duration-200 group-hover:scale-110">
                  {item.type === "error" && (
                    <XCircle className="size-4.5 text-red-500/90" />
                  )}
                  {item.type === "warning" && (
                    <AlertTriangle className="size-4.5 text-amber-500/90" />
                  )}
                  {item.type === "success" && (
                    <CheckCircle2 className="size-4.5 text-emerald-500/90" />
                  )}
                  {item.type === "info" && (
                    <Info className="size-4.5 text-blue-500/90" />
                  )}
                </div>

                <div className="flex flex-col">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-foreground mr-1.5 text-[13px] font-medium">
                      {item.category}
                    </span>
                    <span className="text-muted-foreground/80 text-[10px] font-medium tracking-wider">
                      {item.time}{" "}
                      {item.isRead ? (
                        ""
                      ) : (
                        <span className="ml-1 inline-block h-1.5 w-1.5 rounded-full bg-red-500" />
                      )}
                    </span>
                  </div>
                  <p className="text-muted-foreground line-clamp-2 w-full text-xs leading-relaxed">
                    {item.message}
                  </p>
                </div>
              </DropdownMenuItem>
            ))
          ) : (
            <div className="flex h-100 flex-col items-center justify-center gap-2 p-5">
              <Bell className="text-muted-foreground size-6" />
              <p className="text-muted-foreground text-sm">
                No new notifications
              </p>
            </div>
          )}
        </ScrollArea>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default Notification;
