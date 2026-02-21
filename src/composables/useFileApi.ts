import axios from '@nextcloud/axios'
import { generateUrl } from '@nextcloud/router'

interface FileResponse {
    content: string
    etag: string
    name: string
    mtime: number
}

interface SaveResponse {
    etag: string
}

export function useFileApi() {
    async function loadFile(path: string): Promise<FileResponse> {
        const url = generateUrl('/apps/markdown_editor/api/v1/file')
        const response = await axios.get<FileResponse>(url, {
            params: { path },
        })
        return response.data
    }

    async function saveFile(path: string, content: string, etag: string): Promise<SaveResponse> {
        const url = generateUrl('/apps/markdown_editor/api/v1/file')
        const response = await axios.put<SaveResponse>(url, { path, content, etag })
        return response.data
    }

    return { loadFile, saveFile }
}
