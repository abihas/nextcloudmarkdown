export interface FrontmatterData {
    title?: string
    tags?: string[]
    aliases?: string[]
    date?: string
    modified?: string
    [key: string]: unknown
}
