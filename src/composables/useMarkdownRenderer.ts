import { computed, ref } from 'vue'
import { createMarkdownIt } from '../renderer/index'
import type MarkdownIt from 'markdown-it'

let instance: MarkdownIt | null = null

function getRenderer(): MarkdownIt {
    if (!instance) {
        instance = createMarkdownIt()
    }
    return instance
}

export function useMarkdownRenderer(source: { value: string }) {
    const html = computed(() => {
        try {
            return getRenderer().render(source.value)
        } catch (e) {
            console.error('Markdown render error:', e)
            return '<p class="markdown-render-error">Render error</p>'
        }
    })

    return { html }
}
