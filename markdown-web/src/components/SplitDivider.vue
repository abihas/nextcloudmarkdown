<template>
    <div
        class="split-divider"
        role="separator"
        :aria-orientation="'vertical'"
        tabindex="0"
        @mousedown="startDrag"
        @keydown.left="nudge(-10)"
        @keydown.right="nudge(10)"
    />
</template>

<script setup lang="ts">
const emit = defineEmits<{
    resize: [deltaX: number]
}>()

function startDrag(event: MouseEvent) {
    event.preventDefault()

    const startX = event.clientX

    function onMove(e: MouseEvent) {
        emit('resize', e.clientX - startX)
    }

    function onUp() {
        window.removeEventListener('mousemove', onMove)
        window.removeEventListener('mouseup', onUp)
    }

    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
}

function nudge(delta: number) {
    emit('resize', delta)
}
</script>
