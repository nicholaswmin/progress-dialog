// A blocking progress indicator, driven by standard progress events.
// It is itself the listener, so it is added to a source's events:
//
//   for (const type of ProgressDialog.events)
//     source.addEventListener(type, element)
//
// It opens on `loadstart`, fills on `progress`, and closes on `load`
// or `abort`. On `error` or `timeout` it stays open and offers a
// retry, which it reports as a `retry` event. Its words are the
// page's, in slots named after the event each one goes with.
export class ProgressDialog extends HTMLElement {
  // What each event does. `this` is the element.
  static #phases = {
    loadstart (event) {
      this.#error.hidden = true
      this.#measure(event)
      this.#open()
    },

    progress (event) {
      this.#measure(event)
    },

    load () {
      this.#dialog.close()
    },

    abort () {
      this.#dialog.close()
    },

    error () {
      this.#fail()
    },

    timeout () {
      this.#fail()
    }
  }

  static events = Object.keys(this.#phases)

  // A page that enforces Trusted Types takes markup only from a policy.
  static #policy = globalThis.trustedTypes?.createPolicy(
    'progress-dialog', { createHTML: html => html }
  )

  static #markup = `
    <dialog closedby="none" aria-labelledby="label">
      <label id="label">
        <progress></progress>
        <slot name="loadstart"></slot>
        <slot name="progress"></slot>
        <strong role="alert" hidden><slot name="error"></slot></strong>
      </label>
      <button type="button"><slot name="retry"></slot></button>
    </dialog>
  `

  // The styles are a sheet made in script, which a page's policy
  // against inline styles lets through. Sizes are in `em`, so the
  // element scales with the text around it. Colours are the system's,
  // so it follows the page's colour scheme and accent.
  static #styles = new CSSStyleSheet()

  static {
    this.#styles.replaceSync(`
      /* The element takes no place in the page's layout; only the
         dialog inside it is ever drawn. */
      :host { display: contents }

      dialog {
        /* A margin of 1.5em a side, and a cap that keeps the
           indeterminate segment short. */
        inline-size: min(100% - 3em, 37.5em);
        border: 0;
        outline: 0;
        padding: 0;
        background: none;
        opacity: 0;
        -webkit-user-select: none;
        user-select: none;
        transition:
          opacity 0.08s ease-in-out,
          display 0.08s allow-discrete,
          overlay 0.08s allow-discrete;
      }
      dialog[open] { opacity: 1 }
      dialog[open], label {
        display: grid;
        justify-items: center;
        gap: 0.5em;
      }
      label { justify-self: stretch }

      dialog::backdrop {
        background: color-mix(in srgb, Canvas 70%, transparent);
        backdrop-filter: blur(0.25em);
      }

      @starting-style {
        dialog[open] { opacity: 0 }
      }

      progress { inline-size: 100%; block-size: 0.2em }
      label > slot, strong { font-size: 0.65em; font-weight: 300 }
      label > slot { color: AccentColor }

      /* Only the error can be selected. Safari knows the property
         only by its prefixed name. */
      strong { -webkit-user-select: text; user-select: text }

      /* The retry button speaks in the page's font. It keeps its
         place while hidden, so nothing moves when it appears. */
      button { font: inherit; visibility: hidden }

      /* The first caption shows while the bar has no value, the
         second once it has one. */
      progress:not(:indeterminate) ~ slot[name="loadstart"],
      progress:indeterminate ~ slot[name="progress"] { display: none }

      /* A failure replaces the captions, offers the retry, and
         turns the error and the bar red: the system's red where the
         browser has one, Material Design's Red 500 where it does
         not. */
      dialog:has(strong:not([hidden])) {
        color: #f44336;
        color: -apple-system-red;
        accent-color: currentColor;

        label > slot { display: none }
        button { visibility: visible }
      }
    `)
  }

  #dialog
  #progress
  #error
  #retry

  constructor () {
    super()

    const root = this.attachShadow({ mode: 'open' })

    root.adoptedStyleSheets = [ProgressDialog.#styles]
    root.innerHTML =
      ProgressDialog.#policy?.createHTML(ProgressDialog.#markup) ??
      ProgressDialog.#markup

    this.#dialog = root.querySelector('dialog')
    this.#progress = root.querySelector('progress')
    this.#error = root.querySelector('strong')
    this.#retry = root.querySelector('button')

    // Escape must not dismiss it. The `closedby` attribute says so. A
    // listener alone gives way on the third press, and is here for a
    // browser that does not know the attribute.
    this.#dialog.addEventListener('cancel', event =>
      event.preventDefault())
    this.#retry.addEventListener('click', () =>
      this.dispatchEvent(new Event('retry')))
  }

  // Called by the browser with each event the element listens to.
  handleEvent (event) {
    ProgressDialog.#phases[event.type]?.call(this, event)
  }

  // Moving the element within a page takes its dialog out of the top
  // layer, so an open one is opened again where it lands.
  connectedCallback () {
    if (this.#dialog.open)
      this.#open()
  }

  // A bar without a value is indeterminate, which is also right for
  // progress of unknown length.
  #measure ({ lengthComputable, loaded, total }) {
    if (lengthComputable && total)
      this.#progress.value = loaded / total
    else
      this.#progress.removeAttribute('value')
  }

  #open () {
    if (this.#dialog.matches(':modal'))
      return

    this.#dialog.close()
    this.#dialog.showModal()
  }

  #fail () {
    // A bar without a value keeps moving, which a failure must not.
    if (this.#progress.matches(':indeterminate'))
      this.#progress.value = 0

    this.#error.hidden = false
    this.#open()

    // The retry is the one way on, so it takes the focus.
    this.#retry.focus()
  }
}

customElements.define('progress-dialog', ProgressDialog)
