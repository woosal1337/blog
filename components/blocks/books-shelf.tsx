"use client";

import { ListHeader } from "@/components/ds/list-header";
import {
	SheetDialog,
	SheetDialogContent,
	SheetDialogDescription,
	SheetDialogHeader,
} from "@/components/ds/sheet-dialog";
import { Tile } from "@/components/ds/tile";
import {
	type Book,
	type BookCategory,
	bookCategories,
	books,
} from "@/data/books";
import { useState } from "react";

const categoryLabel = new Map(
	bookCategories.map((category) => [category.key, category.label]),
);

const chip =
	"caps flex-none whitespace-nowrap aria-pressed:underline aria-[pressed=false]:text-ink-mute";

/** The book list: a grid of covers, filters by category, a sheet per book. */
export function BooksShelf({ title }: { title: string }) {
	const [category, setCategory] = useState<BookCategory | null>(null);
	const [selected, setSelected] = useState<Book | null>(null);
	const shown = category
		? books.filter((book) => book.category === category)
		: books;

	return (
		<>
			<ListHeader title={title}>
				<button
					type="button"
					aria-pressed={category === null}
					onClick={() => setCategory(null)}
					className={chip}
				>
					All
				</button>
				{bookCategories.map((item) => (
					<button
						key={item.key}
						type="button"
						aria-pressed={category === item.key}
						onClick={() => setCategory(item.key)}
						className={chip}
					>
						{item.label}
					</button>
				))}
			</ListHeader>

			<div className="tiles">
				{shown.map((book, index) => (
					<Tile
						key={`${book.title}-${book.author}`}
						onClick={() => setSelected(book)}
						name={book.title}
						line={book.author}
						image={book.cover ?? undefined}
						alt={`${book.title} by ${book.author}`}
						eager={index < 4}
					/>
				))}
			</div>

			<SheetDialog
				open={!!selected}
				onOpenChange={(open) => !open && setSelected(null)}
			>
				{selected && (
					<SheetDialogContent>
						<SheetDialogHeader>{selected.title}</SheetDialogHeader>
						<div className="px-pad pb-1l">
							{selected.cover && (
								<div className="media aspect-[2/3] w-1/2 max-w-[240px]">
									<img
										src={selected.cover}
										alt={`${selected.title} by ${selected.author}`}
									/>
								</div>
							)}
							<SheetDialogDescription className="pt-1l text-ink-soft">
								By {selected.author}
							</SheetDialogDescription>
							<dl className="mt-1l max-w-[448px] border-t border-ink">
								<div className="flex justify-between border-b border-ink py-1l">
									<dt>Category</dt>
									<dd className="caps">
										{categoryLabel.get(selected.category) ?? selected.category}
									</dd>
								</div>
								<div className="flex justify-between py-1l">
									<dt>Progress</dt>
									<dd className="tabular-nums">{selected.progress}%</dd>
								</div>
							</dl>
							<div
								aria-hidden="true"
								className="h-2 max-w-[448px] border border-ink"
							>
								<div
									className="h-full bg-ink"
									style={{ width: `${selected.progress}%` }}
								/>
							</div>
						</div>
					</SheetDialogContent>
				)}
			</SheetDialog>
		</>
	);
}
