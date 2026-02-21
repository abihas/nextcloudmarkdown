import type MarkdownIt from 'markdown-it'

/**
 * Obsidian-style callout plugin for markdown-it.
 * Converts blockquotes starting with > [!TYPE] to styled callout divs.
 *
 * Supported types: NOTE, TIP, IMPORTANT, WARNING, CAUTION,
 *                  INFO, SUCCESS, QUESTION, FAILURE, DANGER, BUG, EXAMPLE, QUOTE
 */

const CALLOUT_TYPES = new Set([
    'note', 'tip', 'important', 'warning', 'caution',
    'info', 'success', 'question', 'failure', 'danger',
    'bug', 'example', 'quote', 'abstract', 'summary',
    'todo', 'check', 'done', 'help', 'faq', 'attention',
    'error', 'missing', 'fail',
])

const CALLOUT_HEADER_RE = /^\[!(\w+)\]([+-]?)(?:\s+(.*))?$/

export function calloutPlugin(md: MarkdownIt): void {
    md.core.ruler.push('callouts', (state) => {
        const tokens = state.tokens

        for (let i = 0; i < tokens.length; i++) {
            if (tokens[i].type !== 'blockquote_open') continue

            // Find the first paragraph inside the blockquote
            const innerParagraphIdx = i + 1
            if (
                innerParagraphIdx >= tokens.length ||
                tokens[innerParagraphIdx].type !== 'paragraph_open'
            ) continue

            const inlineIdx = innerParagraphIdx + 1
            if (
                inlineIdx >= tokens.length ||
                tokens[inlineIdx].type !== 'inline' ||
                !tokens[inlineIdx].children
            ) continue

            const firstChild = tokens[inlineIdx].children![0]
            if (!firstChild || firstChild.type !== 'text') continue

            const firstLine = firstChild.content.split('\n')[0].trim()
            const match = firstLine.match(CALLOUT_HEADER_RE)
            if (!match) continue

            const type = match[1].toLowerCase()
            if (!CALLOUT_TYPES.has(type)) continue

            const foldable = match[2]
            const title = match[3] ?? capitalize(type)
            const isFolded = foldable === '-'
            const canFold = foldable === '+' || foldable === '-'

            // Find the matching blockquote_close
            let closeIdx = i + 1
            let depth = 1
            while (closeIdx < tokens.length && depth > 0) {
                if (tokens[closeIdx].type === 'blockquote_open') depth++
                if (tokens[closeIdx].type === 'blockquote_close') depth--
                closeIdx++
            }
            closeIdx-- // points to blockquote_close

            // Replace blockquote_open with callout div
            tokens[i].type = 'html_block'
            tokens[i].content = `<div class="callout callout-${type}${canFold ? ' callout-foldable' : ''}${isFolded ? ' callout-folded' : ''}" data-callout="${type}">\n<div class="callout-title">${escapeHtml(title)}</div>\n<div class="callout-content">\n`

            // Remove the header line from the inline token
            const restContent = firstChild.content.slice(firstLine.length).trimStart()
            if (restContent) {
                firstChild.content = restContent
            } else {
                // Remove the first child entirely
                tokens[inlineIdx].children!.shift()
            }

            // Replace blockquote_close with closing div
            tokens[closeIdx].type = 'html_block'
            tokens[closeIdx].content = '</div></div>\n'
        }
    })
}

function capitalize(str: string): string {
    return str.charAt(0).toUpperCase() + str.slice(1)
}

function escapeHtml(str: string): string {
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
}
