import { PostToc } from "@/components/blocks/post-toc";
import { BackButton } from "@/components/ds/back-button";

export default function WorkLayout({
	children,
}: Readonly<{ children: React.ReactNode }>) {
	return (
		<div className="mx-auto max-w-column px-6 py-14 sm:py-20 xl:grid xl:max-w-shell xl:grid-cols-[200px_minmax(0,1fr)] xl:gap-x-14">
			<aside className="hidden xl:block">
				<div className="sticky top-24">
					<PostToc />
				</div>
			</aside>
			<div className="min-w-0">
				<BackButton href="/works" label="Back to works" className="mb-8" />
				<article className="w-full min-w-0 [&>:is(p,ol,ul:not(.grid))]:max-w-[620px]">
					{children}
				</article>
			</div>
		</div>
	);
}
