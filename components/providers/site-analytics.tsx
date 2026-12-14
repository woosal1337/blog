"use client";
import { OA_COLLECTOR_URL, OA_TRACKING_KEY } from "@/lib/analytics";
import { usePathname } from "next/navigation";
export function SiteAnalytics() {
	const path = usePathname();
	if (path === "/eval" || path?.startsWith("/eval/")) return null;
	return (
		<script
			async
			src={`${OA_COLLECTOR_URL}/oa.js`}
			data-key={OA_TRACKING_KEY}
			data-collector={OA_COLLECTOR_URL}
		/>
	);
}
