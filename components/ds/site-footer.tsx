import { OA_EVENTS, eventProps } from "@/lib/analytics";
import { Arrow } from "./glyphs";
import { ELSEWHERE } from "./site-header";
import { SmartLink, TierLink } from "./smart-link";
import { WORDMARK, Wordmark } from "./wordmark";

const INDEX = [
	{ href: "/blog", label: "Blog" },
	{ href: "/projects", label: "Projects" },
	{ href: "/videos", label: "Videos" },
	{ href: "/wall", label: "Shelf" },
	{ href: "/lab", label: "Lab" },
	{ href: "/about", label: "About" },
];

function Column({
	title,
	children,
}: { title: string; children: React.ReactNode }) {
	return (
		<div>
			<h2 className="px-pad pb-1l">{title}</h2>
			<ul className="flex flex-col gap-1l px-4u pb-2l md:gap-2 md:px-5u md:pb-1l">
				{children}
			</ul>
		</div>
	);
}

export function SiteFooter() {
	return (
		<footer className="pb-1l">
			<div className="flex flex-col items-center gap-1 py-12">
				<Wordmark />
				<span className="tracking-[0.4em] [margin-right:-0.4em]">CHELE.BI</span>
			</div>

			<div className="grid md:grid-cols-4">
				<Column title="Contact">
					<li>
						<TierLink href="mailto:ege@chele.bi">
							Email <span className="link ml-1u">ege[at]chele.bi</span>
						</TierLink>
					</li>
					<li>
						<TierLink href="/about">About</TierLink>
					</li>
					<li>
						<TierLink href="/blog/rss.xml">RSS feed</TierLink>
					</li>
				</Column>
				<Column title="Index">
					{INDEX.map((item) => (
						<li key={item.href}>
							<TierLink href={item.href}>{item.label}</TierLink>
						</li>
					))}
				</Column>
				<Column title="Social">
					{ELSEWHERE.map((item) => (
						<li key={item.href}>
							<TierLink href={item.href}>{item.label}</TierLink>
						</li>
					))}
				</Column>
				<div className="order-first px-pad pb-2l md:order-none">
					<h2 className="pb-2">Subscribe to the feed</h2>
					<a
						href="/blog/rss.xml"
						className="flex items-center justify-between gap-2u border-b border-ink py-2"
						{...eventProps(OA_EVENTS.rss)}
					>
						<span className="min-w-0 truncate">chele.bi/blog/rss.xml</span>
						<span className="flex h-6 w-6 flex-none items-center justify-center border border-ink">
							<Arrow className="arrow !w-3" viewBox="8 0 12 10" />
						</span>
					</a>
				</div>
			</div>

			<div className="mt-12 flex flex-col justify-between gap-2 px-pad md:flex-row">
				<p>
					©{new Date().getFullYear()} {WORDMARK}.
					<br className="hidden md:block" />
					<span className="mt-2 block">
						<SmartLink href="/blog/rss.xml" className="link">
							Feed
						</SmartLink>
						,{" "}
						<SmartLink href="/sitemap.xml" className="link">
							Sitemap
						</SmartLink>
						.
					</span>
				</p>
				<p>
					AI engineer at{" "}
					<SmartLink href="https://refikanadolstudio.com/" className="link">
						Refik Anadol Studio
					</SmartLink>
					.
				</p>
			</div>
		</footer>
	);
}
