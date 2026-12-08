import Link from "next/link";
import { Fragment } from "react";
import {
  Breadcrumb as BreadcrumbRoot,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

export interface IBreadcrumbItem {
  label: string;
  href?: string;
  icon?: React.ReactNode;
}

interface CustomBreadcrumbProps {
  items: IBreadcrumbItem[];
  itemsToDisplay?: number;
  className?: string;
}

type OmittedItem = { type: "item"; item: IBreadcrumbItem };
type OmittedEllipsis = { type: "ellipsis"; collapsedItems: IBreadcrumbItem[] };
type RenderedItem = OmittedItem | OmittedEllipsis;

export function Breadcrumb({
  items,
  itemsToDisplay = 3,
  className,
}: CustomBreadcrumbProps) {
  const getRenderedItems = (): RenderedItem[] => {
    if (items.length <= itemsToDisplay) {
      return items.map((item) => ({ type: "item", item }));
    }

    const startItems = items
      .slice(0, 1)
      .map((item) => ({ type: "item" as const, item }));
    const endItemsCount = Math.max(itemsToDisplay - 2, 1);
    const endItems = items
      .slice(-endItemsCount)
      .map((item) => ({ type: "item" as const, item }));
    const collapsedItems = items.slice(1, -endItemsCount);

    return [...startItems, { type: "ellipsis", collapsedItems }, ...endItems];
  };

  const renderedItems = getRenderedItems();

  const renderItemContent = (item: IBreadcrumbItem) => (
    <span className="flex items-center gap-1.5">
      {item.icon && <span className="shrink-0">{item.icon}</span>}
      <span className="max-w-28 truncate md:max-w-50">{item.label}</span>
    </span>
  );

  return (
    <BreadcrumbRoot className={cn(className)}>
      <BreadcrumbList>
        {renderedItems.map((renderedObj, index) => {
          const isLast = index === renderedItems.length - 1;

          return (
            <Fragment key={index}>
              <BreadcrumbItem>
                {renderedObj.type === "ellipsis" ? (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button size="icon-sm" variant="ghost">
                        <BreadcrumbEllipsis />
                        <span className="sr-only">Toggle menu</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                      align="start"
                      className="bg-background min-w-56"
                    >
                      <DropdownMenuGroup>
                        {renderedObj.collapsedItems.map((colItem, idx) => (
                          <DropdownMenuItem key={idx} asChild>
                            {colItem.href ? (
                              <Link
                                href={colItem.href}
                                className="w-full cursor-pointer"
                              >
                                {renderItemContent(colItem)}
                              </Link>
                            ) : (
                              <span className="w-full">
                                {renderItemContent(colItem)}
                              </span>
                            )}
                          </DropdownMenuItem>
                        ))}
                      </DropdownMenuGroup>
                    </DropdownMenuContent>
                  </DropdownMenu>
                ) : (
                  <>
                    {isLast || !renderedObj.item.href ? (
                      <BreadcrumbPage>
                        {renderItemContent(renderedObj.item)}
                      </BreadcrumbPage>
                    ) : (
                      <BreadcrumbLink asChild>
                        <Link href={renderedObj.item.href}>
                          {renderItemContent(renderedObj.item)}
                        </Link>
                      </BreadcrumbLink>
                    )}
                  </>
                )}
              </BreadcrumbItem>

              {!isLast && <BreadcrumbSeparator />}
            </Fragment>
          );
        })}
      </BreadcrumbList>
    </BreadcrumbRoot>
  );
}
