import { ShapeStudy } from "@/components/blocks/shape-study";
import { Diamond } from "@/components/ds/glyphs";
import { SmartLink } from "@/components/ds/smart-link";
import { ProfilePageJsonLd } from "@/components/seo/json-ld";
import { formatTag } from "@/lib/blog-utils";
import { createPageMetadata } from "@/lib/seo";
import { awards, education, fellowships, workExperience } from "@/lib/utils";

export const metadata = createPageMetadata({
	title: "About ege (e/acc) — AI Engineer and Open-Source Developer",
	description:
		"Meet ege (e/acc), an AI engineer at Refik Anadol Studio building generative-art systems, agent infrastructure, and open-source developer tools.",
	socialDescription:
		"AI engineer building generative-art systems, agent infrastructure, and open-source developer tools.",
	path: "/about",
	absoluteTitle: true,
});

type ResumeRowProps = {
	href?: string;
	title: string;
	right: string;
	subtitle?: React.ReactNode;
	tags?: string[];
	active?: boolean;
};

function ResumeRow({
	href,
	title,
	right,
	subtitle,
	tags,
	active = false,
}: ResumeRowProps) {
	return (
		<li>
			<p>
				{href ? (
					<SmartLink href={href} className="link">
						{title}
					</SmartLink>
				) : (
					title
				)}
				{active && <span className="text-success"> [Current]</span>}
			</p>
			<p className="text-ink-soft">{right}</p>
			{subtitle && <p className="text-ink-soft">{subtitle}</p>}
			{tags && tags.length > 0 && (
				<p className="text-ink-mute">
					{tags.map((tag) => formatTag(tag)).join(", ")}
				</p>
			)}
		</li>
	);
}

function ResumeGroup({
	label,
	children,
}: { label: string; children: React.ReactNode }) {
	return (
		<section className="mt-2l border-t border-ink pt-1l">
			<h2 id={label.toLowerCase()} className="caps pb-1l">
				{label}
			</h2>
			<ul className="flex flex-col gap-1l pl-indent">{children}</ul>
		</section>
	);
}

const GROUPS = ["Work", "Fellowships", "Awards", "Education"];

export default function AboutPage() {
	return (
		<>
			<ProfilePageJsonLd />
			<div className="detail">
				<div className="detail-media">
					<ShapeStudy
						study="rings"
						className="aspect-square md:aspect-auto md:h-full"
					/>
				</div>
				<div className="detail-text min-w-0">
					<div className="max-w-[max(calc(33.333vw-var(--u)*4),60ch)]">
						<h1 className="caps">About ege (e/acc)</h1>
						<p className="text-ink-soft">AI, research, art</p>
						<div className="mt-1l flex flex-col gap-1l pl-indent">
							<p>
								I&apos;m Ege. I work as an AI engineer at a studio where code
								meets large scale generative art, and I contribute to open
								source on the side. Before that I shipped blockchain payments,
								built a stealth fintech, and consulted for a newsroom. Earlier
								still I founded companies that delivered blockchain and software
								products to B2B clients in Miami, Dubai, and Istanbul.
							</p>
							<p>
								I studied CS at the same university twice, and finished the
								bachelor&apos;s in 2024 before I started the master&apos;s the
								same year. Hackathons taught me to ship in two days, and two
								fellowships paid for the rest. I speak four languages.
							</p>
						</div>
						<ul className="mt-1l pl-indent">
							{GROUPS.map((group, index) => (
								<li key={group}>
									<a
										href={`#${group.toLowerCase()}`}
										className="flex min-h-[27px] items-center md:min-h-6"
									>
										<Diamond />
										{"ABCD"[index]}·{group} »
									</a>
								</li>
							))}
						</ul>
						<a href="mailto:ege@chele.bi" className="btn-fill mt-2l">
							Email ege[at]chele.bi
						</a>

						<ResumeGroup label="Work">
							{workExperience.map((job) => (
								<ResumeRow
									key={`${job.company}-${job.period}`}
									href={job.url}
									title={`${job.title} · ${job.company}`}
									right={job.period}
									subtitle={job.description}
									tags={job.tags}
									active={job.active}
								/>
							))}
						</ResumeGroup>
						<ResumeGroup label="Fellowships">
							{fellowships.map((fellowship) => (
								<ResumeRow
									key={fellowship.org}
									href={fellowship.url}
									title={`${fellowship.title} · ${fellowship.org}`}
									right={fellowship.period}
									subtitle={fellowship.description}
								/>
							))}
						</ResumeGroup>
						<ResumeGroup label="Awards">
							{awards.map((award) => (
								<ResumeRow
									key={award.name}
									href={award.url}
									title={`${award.name} · ${award.place}`}
									right={award.year}
									subtitle={award.description}
								/>
							))}
						</ResumeGroup>
						<ResumeGroup label="Education">
							{education.map((entry) => (
								<ResumeRow
									key={entry.title}
									href={entry.url}
									title={entry.title}
									right={entry.period}
									subtitle={entry.description}
								/>
							))}
						</ResumeGroup>
					</div>
				</div>
			</div>
		</>
	);
}
