import { visit } from "unist-util-visit";

/* Posts and app articles already show their title as the page's h1, so turn any h1 in the body into an h2 */
export function remarkDemoteH1() {
	return (tree, file) => {
		const path = (file.path || "").replace(/\\/g, "/");
		if (!/\/content\/(posts|appArticles)\//.test(path)) return;
		visit(tree, "heading", (node) => {
			if (node.depth === 1) node.depth = 2;
		});
	};
}
