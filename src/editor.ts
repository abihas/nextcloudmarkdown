/**
 * editor.ts — Vue SPA entrypoint.
 * Only loaded when the editor page is rendered.
 */
import { createApp } from 'vue'
import MarkdownEditor from './components/MarkdownEditor.vue'

const app = createApp(MarkdownEditor)
app.mount('#markdown-editor-app')
