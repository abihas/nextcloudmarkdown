import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
    plugins: [vue()],
    build: {
        chunkSizeWarningLimit: 750,
        rollupOptions: {
            output: {
                manualChunks(id) {
                    if (id.includes('codemirror') || id.includes('@codemirror')) {
                        return 'codemirror'
                    }
                    if (id.includes('markdown-it')) {
                        return 'markdown-it'
                    }
                },
            },
        },
    },
})
