import { createAppConfig } from '@nextcloud/vite-config'

export default createAppConfig(
    {
        // Two entrypoints:
        // - main: loaded on every Files page (must stay small)
        // - editor: loaded only in the editor SPA
        main: 'src/main.ts',
        editor: 'src/editor.ts',
    },
    {
        config: {
            build: {
                rollupOptions: {
                    output: {
                        manualChunks(id) {
                            // Split heavy dependencies into separate chunks for lazy loading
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
        },
    },
)
