<template>
    <div class="preview-pane">
        <div
            class="preview-pane__content markdown-body"
            v-html="html"
        />
    </div>
</template>

<script setup lang="ts">
import { useMarkdownRenderer } from '../composables/useMarkdownRenderer'

const props = defineProps<{
    content: string
}>()

// Pass a reactive-like object so useMarkdownRenderer can use computed()
const contentRef = { get value() { return props.content } }
const { html } = useMarkdownRenderer(contentRef)
</script>
