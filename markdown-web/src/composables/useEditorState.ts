import { ref, computed } from 'vue'
import type { ViewMode, FileMetadata } from '../types/editor'

const VIEW_MODE_KEY = 'markdown_editor_view_mode'

export function useEditorState() {
    const content = ref('')
    const savedContent = ref('')
    const metadata = ref<FileMetadata | null>(null)
    const isSaving = ref(false)
    const error = ref<string | null>(null)

    const storedMode = localStorage.getItem(VIEW_MODE_KEY) as ViewMode | null
    const viewMode = ref<ViewMode>(storedMode ?? 'split')

    const isDirty = computed(() => content.value !== savedContent.value)

    function setViewMode(mode: ViewMode) {
        viewMode.value = mode
        localStorage.setItem(VIEW_MODE_KEY, mode)
    }

    function markSaved(newEtag: string) {
        savedContent.value = content.value
        if (metadata.value) {
            metadata.value.etag = newEtag
        }
    }

    return {
        content,
        savedContent,
        metadata,
        viewMode,
        isSaving,
        error,
        isDirty,
        setViewMode,
        markSaved,
    }
}
