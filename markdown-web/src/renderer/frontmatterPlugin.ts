import type MarkdownIt from 'markdown-it'

/**
 * Frontmatter plugin for markdown-it.
 * Strips the YAML frontmatter block (--- ... ---) from rendered output.
 * The frontmatter is handled separately by useFrontmatter.ts.
 */
export function frontmatterPlugin(md: MarkdownIt): void {
    const FRONTMATTER_RE = /^---\r?\n[\s\S]*?\r?\n---\r?\n?/

    md.core.ruler.before('normalize', 'frontmatter_strip', (state) => {
        if (FRONTMATTER_RE.test(state.src)) {
            state.src = state.src.replace(FRONTMATTER_RE, '')
        }
    })
}
