import { computed } from 'vue'
import yaml from 'js-yaml'
import type { FrontmatterData } from '../types/frontmatter'

const FRONTMATTER_REGEX = /^---\r?\n([\s\S]*?)\r?\n---/

export function useFrontmatter(content: { value: string }) {
    const frontmatter = computed<FrontmatterData | null>(() => {
        const match = content.value.match(FRONTMATTER_REGEX)
        if (!match) return null

        try {
            const parsed = yaml.load(match[1])
            if (typeof parsed === 'object' && parsed !== null) {
                return parsed as FrontmatterData
            }
            return null
        } catch {
            return null
        }
    })

    const bodyContent = computed(() => {
        const match = content.value.match(FRONTMATTER_REGEX)
        if (!match) return content.value
        return content.value.slice(match[0].length).trimStart()
    })

    function serializeFrontmatter(data: FrontmatterData): string {
        const yamlStr = yaml.dump(data, { lineWidth: -1 })
        return `---\n${yamlStr}---\n\n${bodyContent.value}`
    }

    return { frontmatter, bodyContent, serializeFrontmatter }
}
