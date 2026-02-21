<template>
    <div class="markdown-editor__toolbar">
        <div class="toolbar__left">
            <span class="toolbar__filename">{{ filename }}</span>
            <span v-if="isDirty" class="toolbar__status toolbar__status--dirty">
                {{ isScheduled ? t('markdown_editor', 'Auto-saving...') : t('markdown_editor', 'Unsaved') }}
            </span>
            <span v-else class="toolbar__status toolbar__status--saved">
                {{ t('markdown_editor', 'Saved') }}
            </span>
        </div>

        <div class="toolbar__center">
            <div class="toolbar__view-toggle" role="group" :aria-label="t('markdown_editor', 'View mode')">
                <button
                    :class="['toolbar__view-btn', { active: viewMode === 'editor' }]"
                    :title="t('markdown_editor', 'Editor only')"
                    @click="$emit('update:viewMode', 'editor')"
                >
                    <span class="icon icon-edit" />
                </button>
                <button
                    :class="['toolbar__view-btn', { active: viewMode === 'split' }]"
                    :title="t('markdown_editor', 'Split view')"
                    @click="$emit('update:viewMode', 'split')"
                >
                    <span class="icon icon-columns" />
                </button>
                <button
                    :class="['toolbar__view-btn', { active: viewMode === 'preview' }]"
                    :title="t('markdown_editor', 'Preview only')"
                    @click="$emit('update:viewMode', 'preview')"
                >
                    <span class="icon icon-eye" />
                </button>
            </div>
        </div>

        <div class="toolbar__right">
            <button
                class="toolbar__save-btn button"
                :disabled="!isDirty || isSaving"
                :title="t('markdown_editor', 'Save (Ctrl+S)')"
                @click="$emit('save')"
            >
                <span v-if="isSaving">{{ t('markdown_editor', 'Saving...') }}</span>
                <span v-else>{{ t('markdown_editor', 'Save') }}</span>
            </button>
        </div>
    </div>
</template>

<script setup lang="ts">
import { t } from '@nextcloud/l10n'
import type { ViewMode } from '../types/editor'

defineProps<{
    filename: string
    isDirty: boolean
    isSaving: boolean
    isScheduled: boolean
    viewMode: ViewMode
}>()

defineEmits<{
    save: []
    'update:viewMode': [mode: ViewMode]
}>()
</script>
