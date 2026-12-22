import { PostShell } from "@/components/blocks/post-shell";
import { getAllWorks } from "@/lib/works";

export default async function WorkLayout({
	children,
}: Readonly<{ children: React.ReactNode }>) {
	const works = (await getAllWorks()).map(({ slug, title, date }) => ({
		slug,
		title,
		date,
	}));
	return (
		<PostShell
			base="/works"
			back={{ href: "/works", label: "Back to works" }}
			items={works}
			stamps={works}
		>
			{children}
		</PostShell>
	);
}
