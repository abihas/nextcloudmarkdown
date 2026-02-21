<template>
    <div class="tree-node">
        <!-- Directory -->
        <div
            v-if="entry.type === 'directory'"
            class="tree-node__row tree-node__row--dir"
            @click="toggleExpand"
        >
            <span class="tree-node__icon">{{ isExpanded ? '▼' : '▶' }}</span>
            <span class="tree-node__name">{{ entry.name }}</span>
        </div>

        <!-- Lazy-loaded children -->
        <div v-if="entry.type === 'directory' && isExpanded" class="tree-node__children">
            <div v-if="isLoadingChildren" class="tree-node__loading">Loading...</div>
            <template v-else>
                <FileTreeNode
                    v-for="child in entry.children ?? []"
                    :key="child.path"
                    :entry="child"
                    :selected-path="selectedPath"
                    @open-file="$emit('open-file', $event)"
                />
            </template>
        </div>

        <!-- File -->
        <div
            v-if="entry.type === 'file'"
            :class="['tree-node__row', 'tree-node__row--file', { 'tree-node__row--selected': selectedPath === entry.path }]"
            @click="$emit('open-file', entry.path)"
        >
            <span class="tree-node__icon">📄</span>
            <span class="tree-node__name">{{ entry.name }}</span>
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useWebDAV } from '../composables/useWebDAV'
import type { DirectoryEntry } from '../types/webdav'

const props = defineProps<{
    entry: DirectoryEntry
    selectedPath: string | null
}>()

defineEmits<{
    'open-file': [path: string]
}>()

const isExpanded = ref(false)
const isLoadingChildren = ref(false)
const { listDirectory } = useWebDAV()

async function toggleExpand() {
    if (!isExpanded.value && !props.entry.isLoaded) {
        isLoadingChildren.value = true
        try {
            const items = await listDirectory(props.entry.path)
            props.entry.children = items
                .filter((item) => item.type === 'directory' || item.basename.endsWith('.md'))
                .map((item) => ({
                    path: item.filename,
                    name: item.basename,
                    type: item.type,
                    etag: item.etag,
                    isLoaded: item.type === 'file',
                }))
                .sort((a, b) => {
                    if (a.type !== b.type) return a.type === 'directory' ? -1 : 1
                    return a.name.localeCompare(b.name)
                })
            props.entry.isLoaded = true
        } catch (e) {
            console.error('Failed to load directory:', props.entry.path, e)
        } finally {
            isLoadingChildren.value = false
        }
    }
    isExpanded.value = !isExpanded.value
}
</script>

<style scoped>
.tree-node__row {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 4px 8px;
    cursor: pointer;
    font-size: 13px;
    color: var(--color-main-text, #cdd6f4);
    user-select: none;
    border-radius: 4px;
    margin: 1px 4px;
}

.tree-node__row:hover {
    background: var(--color-background-hover, #313244);
}

.tree-node__row--selected {
    background: var(--color-primary-element-light, #45475a);
    color: var(--color-primary-element-text, #cba6f7);
}

.tree-node__icon {
    font-size: 11px;
    width: 14px;
    flex-shrink: 0;
}

.tree-node__name {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.tree-node__children {
    padding-left: 16px;
}

.tree-node__loading {
    padding: 4px 8px;
    font-size: 12px;
    color: var(--color-text-maxcontrast, #a6adc8);
}
</style>
