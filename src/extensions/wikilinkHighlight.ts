import { Decoration, DecorationSet, EditorView, ViewPlugin, ViewUpdate } from '@codemirror/view'
import { RangeSetBuilder } from '@codemirror/state'

const wikilinkMark = Decoration.mark({ class: 'cm-wikilink' })

function buildDecorations(view: EditorView): DecorationSet {
    const builder = new RangeSetBuilder<Decoration>()
    const WIKILINK_RE = /\[\[[^\]]+\]\]/g

    for (const { from, to } of view.visibleRanges) {
        const text = view.state.sliceDoc(from, to)
        let match: RegExpExecArray | null

        WIKILINK_RE.lastIndex = 0
        while ((match = WIKILINK_RE.exec(text)) !== null) {
            builder.add(from + match.index, from + match.index + match[0].length, wikilinkMark)
        }
    }

    return builder.finish()
}

export const wikilinkHighlight = ViewPlugin.fromClass(
    class {
        decorations: DecorationSet

        constructor(view: EditorView) {
            this.decorations = buildDecorations(view)
        }

        update(update: ViewUpdate) {
            if (update.docChanged || update.viewportChanged) {
                this.decorations = buildDecorations(update.view)
            }
        }
    },
    {
        decorations: (v) => v.decorations,
    },
)
