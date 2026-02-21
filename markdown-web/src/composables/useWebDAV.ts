import { createClient } from 'webdav'
import type { WebDAVFile } from '../types/webdav'

// nginx proxies /webdav/ → Nextcloud WebDAV root for the configured user
// Credentials are injected by nginx, never exposed to the browser
const client = createClient('/webdav')

export function useWebDAV() {
    async function listDirectory(path: string): Promise<WebDAVFile[]> {
        const items = await client.getDirectoryContents(path)
        // getDirectoryContents returns FileStat[] or ResponseDataDetailed<FileStat[]>
        const contents = Array.isArray(items) ? items : items.data
        return contents.map((item) => ({
            filename: item.filename,
            basename: item.basename,
            type: item.type as 'file' | 'directory',
            size: item.size,
            lastmod: item.lastmod,
            etag: item.etag ?? null,
            mime: item.mime,
        }))
    }

    async function loadFile(path: string): Promise<{ content: string; etag: string }> {
        const response = await client.getFileContents(path, { details: true, format: 'text' })
        const detailed = response as { data: string; headers: Record<string, string> }
        const etag = detailed.headers['etag'] ?? detailed.headers['ETag'] ?? ''
        return {
            content: detailed.data,
            etag: etag.replace(/^"(.*)"$/, '$1'), // strip surrounding quotes
        }
    }

    async function saveFile(
        path: string,
        content: string,
        etag: string,
    ): Promise<{ etag: string }> {
        // If-Match header ensures we only overwrite the version we last read
        const result = await client.putFileContents(path, content, {
            overwrite: true,
            headers: etag ? { 'If-Match': `"${etag}"` } : {},
        })

        if (result === false) {
            // putFileContents returns false on 412 Precondition Failed
            throw new ConflictError('Conflict: file was modified externally.')
        }

        // Fetch updated ETag by doing a HEAD-style directory listing of the parent
        // The simplest approach: re-read the file headers via a zero-range request
        const updated = await client.stat(path) as { etag?: string }
        return { etag: (updated.etag ?? '').replace(/^"(.*)"$/, '$1') }
    }

    return { listDirectory, loadFile, saveFile }
}

export class ConflictError extends Error {
    constructor(message: string) {
        super(message)
        this.name = 'ConflictError'
    }
}
