import { FilterGrid } from "@/components/ds/filter-grid";
import { createPageMetadata } from "@/lib/seo";
import { allProjects, isNew } from "@/lib/utils";

export const metadata = createPageMetadata({
	title: "AI Systems and Open-Source Developer Projects",
	description:
		"AI systems, local-first developer tools, agent infrastructure, and open-source software designed and built by ege (e/acc).",
	socialDescription:
		"AI systems, local-first developer tools, agent infrastructure, and open-source software built by ege (e/acc).",
	path: "/projects",
});

function cardDate(date: string): string {
	return new Date(date).toLocaleDateString("en-US", {
		month: "long",
		day: "numeric",
		year: "numeric",
	});
}

export default function ProjectsPage() {
	return (
		<FilterGrid
			title="AI and open-source projects"
			intro="Agent infrastructure, local-first developer tools, and applied AI systems I have designed and shipped."
			items={allProjects.map((project) => ({
				id: project.name,
				href: project.href,
				name: project.name,
				line: project.date ? cardDate(project.date) : undefined,
				note: project.desc,
				image: project.logo,
				alt: `${project.name} logo`,
				fit: "logo" as const,
				mark: project.comingSoon
					? "Soon"
					: isNew(project.date)
						? "New"
						: undefined,
			}))}
		/>
	);
}
