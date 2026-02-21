import { watch, ref } from 'vue'

const AUTO_SAVE_DELAY = 2000 // ms

export function useAutoSave(
    isDirty: { value: boolean },
    onSave: () => Promise<void>,
) {
    let timer: ReturnType<typeof setTimeout> | null = null
    const isScheduled = ref(false)

    watch(
        () => isDirty.value,
        (dirty) => {
            if (!dirty) {
                if (timer) {
                    clearTimeout(timer)
                    timer = null
                    isScheduled.value = false
                }
                return
            }

            if (timer) clearTimeout(timer)
            isScheduled.value = true
            timer = setTimeout(async () => {
                isScheduled.value = false
                timer = null
                if (isDirty.value) {
                    await onSave()
                }
            }, AUTO_SAVE_DELAY)
        },
    )

    function cancelAutoSave() {
        if (timer) {
            clearTimeout(timer)
            timer = null
            isScheduled.value = false
        }
    }

    return { isScheduled, cancelAutoSave }
}
