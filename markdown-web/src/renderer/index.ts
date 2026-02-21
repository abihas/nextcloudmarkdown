import MarkdownIt from 'markdown-it'
import { wikilinkPlugin } from './wikilinkPlugin'
import { calloutPlugin } from './calloutPlugin'
import { frontmatterPlugin } from './frontmatterPlugin'

/**
 * Creates and returns a configured markdown-it instance with all plugins.
 * Called once and cached by useMarkdownRenderer.ts.
 */
export function createMarkdownIt(): MarkdownIt {
    const md = new MarkdownIt({
        html: false,        // Don't allow raw HTML for security
        breaks: false,      // GFM line breaks
        linkify: true,      // Auto-link URLs
        typographer: true,  // Smart quotes, dashes
    })

    // Order matters: frontmatter must strip before other plugins run
    md.use(frontmatterPlugin)
    md.use(wikilinkPlugin)
    md.use(calloutPlugin)

    return md
}
