import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva } from "class-variance-authority";

import { cn } from "@/lib/utils";

const Item = React.forwardRef(
  ({ className, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "div";

    return (
      <Comp
        ref={ref}
        data-slot="item"
        className={cn(
          "flex items-center gap-3 rounded-lg p-3 text-sm",
          className
        )}
        {...props}
      />
    );
  }
);
Item.displayName = "Item";

const ItemGroup = React.forwardRef(({ className, ...props }, ref) => (
  <div
    ref={ref}
    data-slot="item-group"
    className={cn("flex w-full flex-col", className)}
    {...props}
  />
));
ItemGroup.displayName = "ItemGroup";

const ItemMedia = React.forwardRef(
  ({ className, variant = "default", ...props }, ref) => (
    <div
      ref={ref}
      data-slot="item-media"
      className={cn(
        "flex shrink-0 items-center justify-center",
        variant === "icon" && "size-9 rounded-md bg-muted",
        variant === "image" && "size-10 overflow-hidden rounded-md",
        className
      )}
      {...props}
    />
  )
);
ItemMedia.displayName = "ItemMedia";

const ItemContent = React.forwardRef(({ className, ...props }, ref) => (
  <div
    ref={ref}
    data-slot="item-content"
    className={cn("flex min-w-0 flex-1 flex-col gap-1", className)}
    {...props}
  />
));
ItemContent.displayName = "ItemContent";

const ItemTitle = React.forwardRef(({ className, ...props }, ref) => (
  <div
    ref={ref}
    data-slot="item-title"
    className={cn("font-medium leading-none", className)}
    {...props}
  />
));
ItemTitle.displayName = "ItemTitle";

const ItemDescription = React.forwardRef(({ className, ...props }, ref) => (
  <p
    ref={ref}
    data-slot="item-description"
    className={cn("text-muted-foreground text-sm", className)}
    {...props}
  />
));
ItemDescription.displayName = "ItemDescription";

const ItemFooter = React.forwardRef(({ className, ...props }, ref) => (
  <div
    ref={ref}
    data-slot="item-footer"
    className={cn("ml-auto flex shrink-0 items-center", className)}
    {...props}
  />
));
ItemFooter.displayName = "ItemFooter";

const ItemSeparator = React.forwardRef(({ className, ...props }, ref) => (
  <div
    ref={ref}
    data-slot="item-separator"
    role="separator"
    className={cn("mx-3 h-px bg-border", className)}
    {...props}
  />
));
ItemSeparator.displayName = "ItemSeparator";

export {
  Item,
  ItemGroup,
  ItemMedia,
  ItemContent,
  ItemTitle,
  ItemDescription,
  ItemFooter,
  ItemSeparator,
};
