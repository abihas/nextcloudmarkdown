<template>
    <div
        :class="[
            'markdown-editor',
            `markdown-editor--${viewMode}`,
        ]"
    >
        <!-- Error banner -->
        <div v-if="error" class="markdown-editor__error">
            {{ error }}
            <button @click="error = null">×</button>
        </div>

        <!-- Toolbar -->
        <Toolbar
            :filename="metadata?.name ?? ''"
            :is-dirty="isDirty"
            :is-saving="isSaving"
            :is-scheduled="isScheduled"
            :view-mode="viewMode"
            @save="handleSave"
            @update:view-mode="setViewMode"
        />

        <!-- Frontmatter panel (shown above workspace) -->
        <FrontmatterPanel :frontmatter="frontmatter" />

        <!-- Main workspace -->
        <div class="markdown-editor__workspace">
            <EditorPane
                v-if="viewMode !== 'preview'"
                :content="content"
                @update:content="content = $event"
            />

            <SplitDivider
                v-if="viewMode === 'split'"
                @resize="handleResize"
            />

            <PreviewPane
                v-if="viewMode !== 'editor'"
                :content="content"
            />
        </div>

        <!-- Loading overlay -->
        <div v-if="isLoading" class="markdown-editor__loading">
            Loading...
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue'
import Toolbar from './Toolbar.vue'
import FrontmatterPanel from './FrontmatterPanel.vue'
import EditorPane from './EditorPane.vue'
import PreviewPane from './PreviewPane.vue'
import SplitDivider from './SplitDivider.vue'
import { useEditorState } from '../composables/useEditorState'
import { useWebDAV, ConflictError } from '../composables/useWebDAV'
import { useFrontmatter } from '../composables/useFrontmatter'
import { useAutoSave } from '../composables/useAutoSave'

const props = defineProps<{
    filePath: string | null
}>()

const {
    content,
    metadata,
    viewMode,
    isSaving,
    error,
    isDirty,
    setViewMode,
    markSaved,
} = useEditorState()

const { loadFile, saveFile } = useWebDAV()
const { frontmatter } = useFrontmatter(content)

const isLoading = ref(false)

async function handleSave() {
    if (!metadata.value || isSaving.value) return

    isSaving.value = true
    error.value = null

    try {
        const result = await saveFile(
            metadata.value.path,
            content.value,
            metadata.value.etag,
        )
        markSaved(result.etag)
    } catch (err: unknown) {
        if (err instanceof ConflictError) {
            error.value = 'Conflict: file was modified externally. Reload to see the latest version.'
        } else {
            error.value = 'Failed to save file.'
        }
    } finally {
        isSaving.value = false
    }
}

const { isScheduled } = useAutoSave(isDirty, handleSave)

// Keyboard shortcut: Ctrl+S / Cmd+S
function onKeyDown(e: KeyboardEvent) {
    if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault()
        handleSave()
    }
}

async function openFile(path: string) {
    isLoading.value = true
    error.value = null
    content.value = ''
    metadata.value = null

    try {
        const file = await loadFile(path)
        const name = path.split('/').pop() ?? path
        content.value = file.content
        metadata.value = {
            name,
            path,
            etag: file.etag,
            mtime: Date.now(),
        }
        markSaved(file.etag)
        content.value = file.content
    } catch {
        error.value = 'Failed to load file.'
    } finally {
        isLoading.value = false
    }
}

// Watch for filePath prop changes (file selected in FileBrowser)
import { watch } from 'vue'
watch(
    () => props.filePath,
    (path) => {
        if (path) openFile(path)
    },
    { immediate: true },
)

onMounted(() => {
    window.addEventListener('keydown', onKeyDown)
})

onBeforeUnmount(() => {
    window.removeEventListener('keydown', onKeyDown)
})

function handleResize(deltaX: number) {
    const workspace = document.querySelector('.markdown-editor__workspace') as HTMLElement | null
    if (!workspace) return

    const total = workspace.offsetWidth
    const currentLeft = workspace.querySelector('.editor-pane')?.clientWidth ?? total / 2
    const newLeft = Math.max(200, Math.min(total - 200, currentLeft + deltaX))
    const rightWidth = total - newLeft - 4 // 4px divider
    workspace.style.gridTemplateColumns = `${newLeft}px 4px ${rightWidth}px`
}
</script>
