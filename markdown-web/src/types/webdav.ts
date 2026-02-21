export interface WebDAVFile {
    filename: string
    basename: string
    type: 'file' | 'directory'
    size: number
    lastmod: string
    etag: string | null
    mime?: string
}

export interface DirectoryEntry {
    path: string
    name: string
    type: 'file' | 'directory'
    etag: string | null
    children?: DirectoryEntry[]
    isLoaded?: boolean
}
