<template>
  <dialog
    ref="dialogEl"
    class="contact-dialog"
    aria-labelledby="cdTitle"
    @click="onBackdropClick"
    @close="onClose"
  >
    <div class="aero-frame">
      <div class="aero-titlebar">
        <span class="aero-ico" aria-hidden="true">✉</span>
        <span class="aero-title">Contact — brent aguirre</span>
        <span class="aero-btns">
          <span class="aero-btn aero-min" aria-hidden="true"><i></i></span>
          <span class="aero-btn aero-max" aria-hidden="true"><i></i></span>
          <button type="button" class="aero-btn aero-close" aria-label="close" @click="close">
            <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 2.5 L9.5 9.5 M9.5 2.5 L2.5 9.5" /></svg>
          </button>
        </span>
      </div>
      <div class="cd-inner">
        <span class="label">• 002 — get in touch</span>
        <h2 class="display" id="cdTitle">let's talk</h2>
        <p class="cd-intro">
          Have a question, idea, or just want to say hello? Write it below and
          send it from your own email app.
        </p>
        <form novalidate @submit.prevent="onSubmit">
          <div class="cd-field">
            <label for="cdMessage">message</label>
            <textarea
              id="cdMessage"
              v-model="message"
              name="message"
              rows="5"
              placeholder="What's on your mind?"
              required
            ></textarea>
          </div>
          <div class="cd-actions">
            <button type="submit" class="btn-ink">open in your email app →</button>
          </div>
          <p v-show="opened" class="cd-hint" role="status">
            Your message isn't sent until you press send in your email app. If nothing opened,
            email me at the address below.
          </p>
        </form>
        <div class="cd-alt">
          <span class="cd-alt-sep">Or reach out to me on:</span>
          <div class="cd-alt-links">
            <a :href="`mailto:${ADDRESS}`">{{ ADDRESS }}</a>
            <a href="https://www.linkedin.com/in/brent-aguirre-84153b336/" target="_blank" rel="noopener">linkedin ↗</a>
          </div>
        </div>
      </div>
    </div>
  </dialog>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { useContactDialog } from '@/composables/useContactDialog'

const ADDRESS = 'br5ntaguirre@gmail.com'

const { isOpen, close } = useContactDialog()

const dialogEl = ref<HTMLDialogElement | null>(null)
const message = ref('')
const opened = ref(false)

watch(isOpen, (open) => {
  if (open) dialogEl.value?.showModal()
  else dialogEl.value?.close()
})

function onClose() {
  opened.value = false
  isOpen.value = false
}

function onBackdropClick(e: MouseEvent) {
  if (e.target === dialogEl.value) close()
}

// There is no mail server behind this static site, so the form hands the
// message to the visitor's own email app instead of pretending to send it.
function onSubmit(e: Event) {
  const form = e.target as HTMLFormElement
  if (!form.reportValidity()) return
  const subject = encodeURIComponent('Hello from your portfolio')
  const body = encodeURIComponent(message.value)
  window.location.href = `mailto:${ADDRESS}?subject=${subject}&body=${body}`
  opened.value = true
}
</script>
