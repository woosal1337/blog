"use client";

import { cn } from "@/lib/utils";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import * as React from "react";
import { IconClose } from "./glyphs";

const SheetDialog = DialogPrimitive.Root;
const SheetDialogTrigger = DialogPrimitive.Trigger;
const SheetDialogClose = DialogPrimitive.Close;
const SheetDialogTitle = DialogPrimitive.Title;
const SheetDialogDescription = DialogPrimitive.Description;

/** A full-height sheet that moves in from one side, above a scrim. */
const SheetDialogContent = React.forwardRef<
	React.ElementRef<typeof DialogPrimitive.Content>,
	React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content> & {
		side?: "left" | "right";
	}
>(({ side = "right", className, children, ...props }, ref) => (
	<DialogPrimitive.Portal>
		<DialogPrimitive.Overlay className="scrim fixed inset-0 z-[1040] duration-240 ease-out data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
		<DialogPrimitive.Content
			ref={ref}
			className={cn(
				"layer fixed inset-y-0 z-[1050] flex w-full flex-col overflow-y-auto overscroll-contain outline-none duration-240 ease-out data-[state=closed]:animate-out data-[state=open]:animate-in",
				side === "left"
					? "left-0 data-[state=closed]:slide-out-to-left data-[state=open]:slide-in-from-left"
					: "right-0 md:w-1/2 data-[state=closed]:slide-out-to-right data-[state=open]:slide-in-from-right",
				className,
			)}
			{...props}
		>
			{children}
		</DialogPrimitive.Content>
	</DialogPrimitive.Portal>
));
SheetDialogContent.displayName = "SheetDialogContent";

/** The top row of a sheet: the title at the left, the close button at the right. */
function SheetDialogHeader({ children }: { children: React.ReactNode }) {
	return (
		<div className="flex h-header flex-none items-center justify-between gap-2u px-pad">
			<SheetDialogTitle className="caps min-w-0 truncate">
				{children}
			</SheetDialogTitle>
			<SheetDialogClose aria-label="Close" className="-mr-1 flex-none">
				<IconClose />
			</SheetDialogClose>
		</div>
	);
}

export {
	SheetDialog,
	SheetDialogTrigger,
	SheetDialogClose,
	SheetDialogContent,
	SheetDialogHeader,
	SheetDialogTitle,
	SheetDialogDescription,
};
