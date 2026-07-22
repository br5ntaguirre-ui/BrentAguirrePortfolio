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
          Have a question, idea, or just want to say hello? Fill out the form below and I'll get
          back to you as soon as possible.
        </p>
        <form novalidate @submit.prevent="onSubmit">
          <div class="cd-field">
            <label for="cdEmail">email</label>
            <input id="cdEmail" v-model="email" name="email" type="email" placeholder="your@email.com" required />
          </div>
          <div class="cd-field">
            <label for="cdMessage">message</label>
            <textarea
              id="cdMessage"
              v-model="message"
              name="message"
              rows="5"
              placeholder="What's on your mind? (No character limit, but keep it real)"
              required
            ></textarea>
          </div>
          <div class="cd-actions">
            <button type="submit" class="btn-ink" :disabled="sending">{{ submitLabel }}</button>
          </div>
          <p v-show="sent" class="cd-success">Thanks for reaching out! I'll get back to you soon.</p>
        </form>
        <div class="cd-alt">
          <span class="cd-alt-sep">Or reach out to me on:</span>
          <div class="cd-alt-links">
            <a href="mailto:br5ntaguirre@gmail.com">br5ntaguirre@gmail.com</a>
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

const { isOpen, close } = useContactDialog()

const dialogEl = ref<HTMLDialogElement | null>(null)
const email = ref('')
const message = ref('')
const sending = ref(false)
const sent = ref(false)
const submitLabel = ref('send message →')

watch(isOpen, (open) => {
  if (open) dialogEl.value?.showModal()
  else dialogEl.value?.close()
})

function onClose() {
  isOpen.value = false
}

function onBackdropClick(e: MouseEvent) {
  if (e.target === dialogEl.value) close()
}

// Simulated submit — swap this for a real endpoint (e.g. a Cloudflare
// Pages Function or Formspree) when the form goes live.
function onSubmit(e: Event) {
  const form = e.target as HTMLFormElement
  if (form.reportValidity && !form.reportValidity()) return
  sending.value = true
  submitLabel.value = 'sending...'
  setTimeout(() => {
    submitLabel.value = '✓ sent!'
    sent.value = true
    setTimeout(() => {
      email.value = ''
      message.value = ''
      sending.value = false
      sent.value = false
      submitLabel.value = 'send message →'
      close()
    }, 3000)
  }, 1000)
}
</script>
