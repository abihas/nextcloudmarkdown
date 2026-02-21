import type MarkdownIt from 'markdown-it'

/**
 * Custom wikilink plugin for markdown-it.
 * Converts [[Page Name]] and [[Page Name|Alias]] to links.
 */
export function wikilinkPlugin(md: MarkdownIt): void {
    md.core.ruler.push('wikilinks', (state) => {
        const WIKILINK_RE = /\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g

        for (const token of state.tokens) {
            if (token.type !== 'inline' || !token.children) continue

            const newChildren: typeof token.children = []

            for (const child of token.children) {
                if (child.type !== 'text') {
                    newChildren.push(child)
                    continue
                }

                let lastIndex = 0
                let match: RegExpExecArray | null

                WIKILINK_RE.lastIndex = 0
                while ((match = WIKILINK_RE.exec(child.content)) !== null) {
                    // Text before the wikilink
                    if (match.index > lastIndex) {
                        const textToken = new state.Token('text', '', 0)
                        textToken.content = child.content.slice(lastIndex, match.index)
                        newChildren.push(textToken)
                    }

                    const pageName = match[1].trim()
                    const alias = match[2]?.trim() ?? pageName
                    const href = '#wikilink-' + encodeURIComponent(pageName)

                    const openToken = new state.Token('html_inline', '', 0)
                    openToken.content = `<a href="${escapeHtml(href)}" class="wikilink" data-page="${escapeHtml(pageName)}">`
                    newChildren.push(openToken)

                    const textToken = new state.Token('text', '', 0)
                    textToken.content = alias
                    newChildren.push(textToken)

                    const closeToken = new state.Token('html_inline', '', 0)
                    closeToken.content = '</a>'
                    newChildren.push(closeToken)

                    lastIndex = match.index + match[0].length
                }

                if (lastIndex === 0) {
                    // No wikilinks found, keep original token unchanged
                    newChildren.push(child)
                } else if (lastIndex < child.content.length) {
                    // Remaining text after last wikilink
                    const textToken = new state.Token('text', '', 0)
                    textToken.content = child.content.slice(lastIndex)
                    newChildren.push(textToken)
                }
            }

            token.children = newChildren
        }
    })
}

function escapeHtml(str: string): string {
    return str
        .replace(/&/g, '&amp;')
        .replace(/"/g, '&quot;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
}
