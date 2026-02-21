/**
 * main.ts — loaded on every Files page (must stay small).
 * Registers the file action handler for .md files.
 */
import { registerFileAction, FileAction } from '@nextcloud/files'
import { generateUrl } from '@nextcloud/router'

const markdownEditorAction = new FileAction({
    id: 'markdown_editor--open',
    displayName: () => 'Open in Markdown Editor',
    iconSvgInline: () => '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M3 3h18v18H3V3zm2 2v14h14V5H5zm2 3h2l2 4 2-4h2v8h-2v-5l-1.5 3h-1L9 11v5H7V8zm9 0h2v5l1.5-3h1l1.5 3V8h2v8h-2l-2-4-2 4h-2V8z"/></svg>',
    default: true,
    order: -10,
    enabled(nodes) {
        return nodes.length === 1 && nodes[0].basename.endsWith('.md')
    },
    async exec(node) {
        const url = generateUrl('/apps/markdown_editor/editor')
            + '?path=' + encodeURIComponent(node.path)
        window.location.href = url
        return null
    },
})

registerFileAction(markdownEditorAction)
