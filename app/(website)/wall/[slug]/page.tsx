import { Diamond } from "@/components/ds/glyphs";
import { SmartLink } from "@/components/ds/smart-link";
import { Tile } from "@/components/ds/tile";
import { fame, getFamePerson } from "@/data/fame";
import { createPageMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

export function generateStaticParams() {
	return fame.map((person) => ({ slug: person.slug }));
}

export async function generateMetadata({
	params,
}: {
	params: Promise<{ slug: string }>;
}): Promise<Metadata> {
	const person = getFamePerson((await params).slug);
	if (!person) return {};
	return createPageMetadata({
		title: person.name,
		description: `${person.name}, ${person.role}. ${person.paragraphs[0]}`,
		path: `/wall/${person.slug}`,
	});
}

export default async function FamePersonPage({
	params,
}: {
	params: Promise<{ slug: string }>;
}) {
	const person = getFamePerson((await params).slug);
	if (!person) notFound();

	const index = fame.indexOf(person);
	const others = [1, 2, 3, 4].map((step) => fame[(index + step) % fame.length]);

	return (
		<>
			<div className="detail">
				<div className="detail-media">
					<div className="media aspect-[2/3] md:aspect-auto md:h-full">
						<img
							src={person.portrait}
							alt={person.portraitAlt}
							style={{ objectPosition: person.portraitPosition }}
						/>
					</div>
				</div>
				<div className="detail-text min-w-0">
					<div className="max-w-[max(calc(33.333vw-var(--u)*4),60ch)]">
						<h1 className="caps">{person.name}</h1>
						<p className="text-ink-soft">{person.role}</p>
						<div className="mt-1l flex flex-col gap-1l pl-indent">
							{person.paragraphs.map((paragraph) => (
								<p key={paragraph}>{paragraph}</p>
							))}
						</div>
						<ul className="mt-1l pl-indent">
							{person.links.map((link, at) => (
								<li key={link.href}>
									<SmartLink
										href={link.href}
										className="flex min-h-[27px] items-center md:min-h-6"
									>
										<Diamond />
										{"ABCDEFGH"[at]}·{link.label} »
									</SmartLink>
								</li>
							))}
						</ul>
						<div className="mt-2l border-t border-ink pt-1l">
							<h2>{person.credit.label ?? "Photograph"}</h2>
							<p className="mt-1l pl-indent text-ink-soft">
								By {person.credit.author}.{" "}
								<a
									href={person.credit.licenseHref}
									target="_blank"
									rel="noopener noreferrer license"
									className="link"
								>
									{person.credit.license}
								</a>
								.{" "}
								<SmartLink href={person.credit.sourceHref} className="link">
									Source
								</SmartLink>
								.{person.credit.note ? ` ${person.credit.note}` : ""}
							</p>
						</div>
					</div>
				</div>
			</div>
			<section>
				<h2 className="caps px-pad py-1l">Wall of fame</h2>
				<div className="tiles">
					{others.map((other) => (
						<Tile
							key={other.slug}
							href={`/wall/${other.slug}`}
							name={other.name}
							line={other.role}
							image={other.portrait}
							alt={other.portraitAlt}
							position={other.portraitPosition}
							imageClassName="grayscale"
						/>
					))}
				</div>
			</section>
		</>
	);
}
