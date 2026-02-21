<template>
    <div v-if="frontmatter" class="frontmatter-panel">
        <div class="frontmatter-panel__header">
            <span class="frontmatter-panel__title">{{ t('markdown_editor', 'Properties') }}</span>
            <button
                class="frontmatter-panel__toggle"
                :aria-expanded="expanded.toString()"
                @click="expanded = !expanded"
            >
                {{ expanded ? '▲' : '▼' }}
            </button>
        </div>

        <div v-if="expanded" class="frontmatter-panel__body">
            <div
                v-for="(value, key) in frontmatter"
                :key="key"
                class="frontmatter-panel__row"
            >
                <span class="frontmatter-panel__key">{{ key }}</span>
                <span class="frontmatter-panel__value">{{ formatValue(value) }}</span>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { t } from '@nextcloud/l10n'
import type { FrontmatterData } from '../types/frontmatter'

defineProps<{
    frontmatter: FrontmatterData | null
}>()

const expanded = ref(true)

function formatValue(value: unknown): string {
    if (Array.isArray(value)) return value.join(', ')
    if (value === null || value === undefined) return ''
    return String(value)
}
</script>
