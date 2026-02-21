<template>
    <div class="app">
        <aside class="app__sidebar">
            <div class="app__sidebar-header">
                <h1 class="app__title">Notes</h1>
            </div>
            <FileBrowser
                :selected-path="selectedPath"
                @open-file="openFile"
            />
        </aside>

        <main class="app__main">
            <MarkdownEditor
                v-if="selectedPath"
                :file-path="selectedPath"
            />
            <div v-else class="app__empty">
                <p>Select a file to start editing</p>
            </div>
        </main>
    </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import FileBrowser from './components/FileBrowser.vue'
import MarkdownEditor from './components/MarkdownEditor.vue'

const selectedPath = ref<string | null>(null)

function openFile(path: string) {
    selectedPath.value = path
}
</script>

<style>
/* Global reset and base styles */
*, *::before, *::after {
    box-sizing: border-box;
}

html, body {
    margin: 0;
    padding: 0;
    height: 100%;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    background: #1e1e2e;
    color: #cdd6f4;
}

#app {
    height: 100%;
}
</style>

<style scoped>
.app {
    display: grid;
    grid-template-columns: 260px 1fr;
    height: 100vh;
    overflow: hidden;
}

.app__sidebar {
    display: flex;
    flex-direction: column;
    overflow: hidden;
    background: #181825;
    border-right: 1px solid #313244;
}

.app__sidebar-header {
    padding: 12px 16px;
    border-bottom: 1px solid #313244;
    flex-shrink: 0;
}

.app__title {
    margin: 0;
    font-size: 16px;
    font-weight: 600;
    color: #cdd6f4;
}

.app__main {
    overflow: hidden;
    display: flex;
    flex-direction: column;
}

.app__empty {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 100%;
    color: #6c7086;
    font-size: 14px;
}
</style>
