import { foldService } from '@codemirror/language'

/**
 * CodeMirror fold extension for YAML frontmatter blocks.
 * Folds the content between the --- delimiters.
 */
export const frontmatterFold = foldService.of((state, lineStart) => {
    // Only match the opening --- on line 0
    if (lineStart !== 0) return null

    const firstLine = state.doc.lineAt(0)
    if (firstLine.text.trim() !== '---') return null

    // Find the closing ---
    let line = state.doc.lineAt(firstLine.to + 1)
    while (line.number <= state.doc.lines) {
        if (line.text.trim() === '---') {
            return { from: firstLine.to, to: line.to }
        }
        if (line.to >= state.doc.length) break
        line = state.doc.lineAt(line.to + 1)
    }

    return null
})
