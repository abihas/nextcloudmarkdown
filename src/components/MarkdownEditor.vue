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
            {{ t('markdown_editor', 'Loading...') }}
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { t } from '@nextcloud/l10n'
import Toolbar from './Toolbar.vue'
import FrontmatterPanel from './FrontmatterPanel.vue'
import EditorPane from './EditorPane.vue'
import PreviewPane from './PreviewPane.vue'
import SplitDivider from './SplitDivider.vue'
import { useEditorState } from '../composables/useEditorState'
import { useFileApi } from '../composables/useFileApi'
import { useFrontmatter } from '../composables/useFrontmatter'
import { useAutoSave } from '../composables/useAutoSave'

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

const { loadFile, saveFile } = useFileApi()
const { frontmatter } = useFrontmatter(content)

const isLoading = ref(true)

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
        if (isAxiosError(err) && err.response?.status === 409) {
            error.value = t('markdown_editor', 'Conflict: file was modified externally. Reload to see changes.')
        } else {
            error.value = t('markdown_editor', 'Failed to save file.')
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

// Load file on mount from ?path= query param
onMounted(async () => {
    const params = new URLSearchParams(window.location.search)
    const path = params.get('path')

    if (!path) {
        error.value = t('markdown_editor', 'No file path specified.')
        isLoading.value = false
        return
    }

    try {
        const file = await loadFile(path)
        content.value = file.content
        metadata.value = {
            name: file.name,
            path,
            etag: file.etag,
            mtime: file.mtime,
        }
        // Set savedContent to match loaded content (no dirty state on load)
        // useEditorState exposes savedContent through markSaved
        markSaved(file.etag)
        // Re-assign content after markSaved so savedContent === content
        content.value = file.content
    } catch {
        error.value = t('markdown_editor', 'Failed to load file.')
    } finally {
        isLoading.value = false
    }

    window.addEventListener('keydown', onKeyDown)
})

onBeforeUnmount(() => {
    window.removeEventListener('keydown', onKeyDown)
})

function handleResize(deltaX: number) {
    // Split resize is handled via CSS custom property
    const workspace = document.querySelector('.markdown-editor__workspace') as HTMLElement | null
    if (!workspace) return

    const total = workspace.offsetWidth
    const currentLeft = workspace.querySelector('.editor-pane')?.clientWidth ?? total / 2
    const newLeft = Math.max(200, Math.min(total - 200, currentLeft + deltaX))
    const rightWidth = total - newLeft - 4 // 4px divider
    workspace.style.gridTemplateColumns = `${newLeft}px 4px ${rightWidth}px`
}

function isAxiosError(err: unknown): err is { response: { status: number } } {
    return typeof err === 'object' && err !== null && 'response' in err
}
</script>
