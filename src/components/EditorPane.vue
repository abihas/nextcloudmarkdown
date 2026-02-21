<template>
    <div class="editor-pane">
        <codemirror
            v-model="localContent"
            :extensions="extensions"
            :style="{ height: '100%' }"
            @change="emit('update:content', localContent)"
        />
    </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { Codemirror } from 'vue-codemirror'
import { markdown } from '@codemirror/lang-markdown'
import { EditorView } from '@codemirror/view'
import { wikilinkHighlight } from '../extensions/wikilinkHighlight'
import { frontmatterFold } from '../extensions/frontmatterFold'

const props = defineProps<{
    content: string
}>()

const emit = defineEmits<{
    'update:content': [value: string]
}>()

const localContent = ref(props.content)

watch(
    () => props.content,
    (newVal) => {
        if (newVal !== localContent.value) {
            localContent.value = newVal
        }
    },
)

const extensions = [
    markdown(),
    EditorView.lineWrapping,
    wikilinkHighlight,
    frontmatterFold,
    EditorView.theme({
        '&': { height: '100%' },
        '.cm-scroller': { overflow: 'auto', fontFamily: 'var(--font-face, monospace)' },
    }),
]
</script>
