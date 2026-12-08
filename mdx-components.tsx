import { ContextRotChart } from "@/components/blocks/context-rot-chart";
import { ContourPlayground } from "@/components/blocks/contour-playground";
import {
	Callout,
	Danger,
	Details,
	LvlUp,
	Note,
	Tip,
	Warn,
} from "@/components/blocks/post-blocks";
import { PostMeta } from "@/components/blocks/post-meta";
import { Quote } from "@/components/blocks/quote";
import { RelatedPosts } from "@/components/blocks/related-posts";
import { IconLink } from "@/components/ds/icon-link";
import { Kbd, KbdGroup } from "@/components/ds/kbd";
import { SmartLink } from "@/components/ds/smart-link";
import { Tag } from "@/components/ds/tag";
import { ArticleJsonLd } from "@/components/seo/json-ld";
import { slugify } from "@/lib/blog-utils";
import { cn } from "@/lib/utils";
import type { MDXComponents } from "mdx/types";
import Image, { type ImageProps } from "next/image";

function textOf(node: unknown): string {
	if (typeof node === "string" || typeof node === "number") return String(node);
	if (Array.isArray(node)) return node.map(textOf).join("");
	if (node && typeof node === "object" && "props" in node) {
		// biome-ignore lint/suspicious/noExplicitAny: react node walking
		return textOf((node as any).props?.children);
	}
	return "";
}

// The spacing and the case of running text come from `.prose` in globals.css.
export function useMDXComponents(components: MDXComponents): MDXComponents {
	return {
		ArticleJsonLd,
		RelatedPosts,
		h1: ({ children, ...props }) => (
			<h1 {...props} className={cn("caps", props.className)}>
				{children}
			</h1>
		),
		h2: ({ children, ...props }) => (
			<h2
				{...props}
				id={props.id ?? slugify(textOf(children))}
				data-toc-heading="2"
			>
				{children}
			</h2>
		),
		h3: ({ children, ...props }) => (
			<h3
				{...props}
				id={props.id ?? slugify(textOf(children))}
				data-toc-heading="3"
			>
				{children}
			</h3>
		),
		blockquote: ({ children, ...props }) => (
			<blockquote
				{...props}
				className={cn("pl-indent italic", props.className)}
			>
				{children}
			</blockquote>
		),
		pre: ({ children, ...props }) => {
			if ("data-language" in props) {
				return <pre {...props}>{children}</pre>;
			}
			return (
				<pre
					{...props}
					className={cn(
						"overflow-x-auto border border-ink bg-paper-2 px-2u py-1l",
						props.className,
					)}
				>
					{children}
				</pre>
			);
		},
		table: ({ children, ...props }) => (
			<div className="wide my-1l overflow-x-auto">
				<table
					{...props}
					className={cn(
						"!my-0 w-full border-collapse border-t border-ink text-left",
						props.className,
					)}
				>
					{children}
				</table>
			</div>
		),
		th: ({ children, ...props }) => (
			<th
				{...props}
				className={cn(
					"caps border-b border-ink py-hl pr-2u align-top font-normal",
					props.className,
				)}
			>
				{children}
			</th>
		),
		td: ({ children, ...props }) => (
			<td
				{...props}
				className={cn(
					"border-b border-line py-hl pr-2u align-top",
					props.className,
				)}
			>
				{children}
			</td>
		),
		img: (props) => (
			// eslint-disable-next-line jsx-a11y/alt-text
			<Image
				sizes="(max-width: 768px) 100vw, 50vw"
				width={1200}
				height={675}
				className="my-1l h-auto w-full"
				{...(props as ImageProps)}
			/>
		),
		a: ({ children, href, ...props }) => {
			if (!href) {
				return <span {...props}>{children}</span>;
			}
			return (
				<SmartLink href={href} {...props}>
					{children}
				</SmartLink>
			);
		},
		Badge: ({ children }: { children: React.ReactNode }) => (
			<Tag>{children}</Tag>
		),
		ContextRotChart,
		ContourPlayground,
		IconLink,
		Kbd,
		KbdGroup,
		PostMeta,
		Quote,
		Callout,
		Note,
		Tip,
		Warn,
		Danger,
		LvlUp,
		Details,
		...components,
	};
}
