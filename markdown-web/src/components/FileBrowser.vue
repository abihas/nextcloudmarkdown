<template>
    <div class="file-browser">
        <div class="file-browser__search">
            <input
                v-model="searchQuery"
                type="search"
                placeholder="Search files..."
                class="file-browser__search-input"
            />
        </div>

        <div class="file-browser__tree">
            <div v-if="isLoading" class="file-browser__loading">Loading...</div>
            <div v-else-if="loadError" class="file-browser__error">{{ loadError }}</div>
            <template v-else>
                <FileTreeNode
                    v-for="entry in filteredRoot"
                    :key="entry.path"
                    :entry="entry"
                    :selected-path="selectedPath"
                    @open-file="onOpenFile"
                />
            </template>
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useWebDAV } from '../composables/useWebDAV'
import type { DirectoryEntry } from '../types/webdav'
import FileTreeNode from './FileTreeNode.vue'

const emit = defineEmits<{
    'open-file': [path: string]
}>()

const props = defineProps<{
    selectedPath: string | null
}>()

const { listDirectory } = useWebDAV()
const rootEntries = ref<DirectoryEntry[]>([])
const isLoading = ref(true)
const loadError = ref<string | null>(null)
const searchQuery = ref('')

async function loadRoot() {
    isLoading.value = true
    loadError.value = null
    try {
        const items = await listDirectory('/')
        rootEntries.value = items
            .filter((item) => item.type === 'directory' || item.basename.endsWith('.md'))
            .map((item) => ({
                path: item.filename,
                name: item.basename,
                type: item.type,
                etag: item.etag,
                isLoaded: item.type === 'file',
            }))
            .sort(sortEntries)
    } catch (e) {
        loadError.value = 'Failed to load files. Check your WebDAV connection.'
        console.error(e)
    } finally {
        isLoading.value = false
    }
}

function sortEntries(a: DirectoryEntry, b: DirectoryEntry): number {
    // Directories first, then files, both sorted alphabetically
    if (a.type !== b.type) return a.type === 'directory' ? -1 : 1
    return a.name.localeCompare(b.name)
}

// Flatten tree for search filtering
function flattenEntries(entries: DirectoryEntry[]): DirectoryEntry[] {
    const result: DirectoryEntry[] = []
    for (const entry of entries) {
        result.push(entry)
        if (entry.children) result.push(...flattenEntries(entry.children))
    }
    return result
}

const filteredRoot = computed<DirectoryEntry[]>(() => {
    if (!searchQuery.value.trim()) return rootEntries.value

    const query = searchQuery.value.toLowerCase()
    const all = flattenEntries(rootEntries.value)
    return all.filter(
        (e) => e.type === 'file' && e.name.toLowerCase().includes(query),
    )
})

function onOpenFile(path: string) {
    emit('open-file', path)
}

onMounted(loadRoot)
</script>

<style scoped>
.file-browser {
    display: flex;
    flex-direction: column;
    height: 100%;
    overflow: hidden;
    background: var(--color-main-background, #1e1e2e);
    border-right: 1px solid var(--color-border, #313244);
}

.file-browser__search {
    padding: 8px;
    border-bottom: 1px solid var(--color-border, #313244);
}

.file-browser__search-input {
    width: 100%;
    padding: 6px 8px;
    border: 1px solid var(--color-border, #313244);
    border-radius: 4px;
    background: var(--color-background-dark, #181825);
    color: var(--color-main-text, #cdd6f4);
    font-size: 13px;
    box-sizing: border-box;
}

.file-browser__tree {
    flex: 1;
    overflow-y: auto;
    padding: 4px 0;
}

.file-browser__loading,
.file-browser__error {
    padding: 16px;
    font-size: 13px;
    color: var(--color-text-maxcontrast, #a6adc8);
}

.file-browser__error {
    color: var(--color-error, #f38ba8);
}
</style>
