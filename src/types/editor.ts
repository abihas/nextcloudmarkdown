export type ViewMode = 'split' | 'editor' | 'preview'

export interface FileMetadata {
    name: string
    path: string
    etag: string
    mtime: number
}

export interface EditorState {
    content: string
    savedContent: string
    metadata: FileMetadata | null
    viewMode: ViewMode
    isDirty: boolean
    isSaving: boolean
    error: string | null
}
