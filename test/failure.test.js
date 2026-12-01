import { ProgressDialog } from '../index.js'

describe('on failure', () => {
  let stage, element, source

  // The element holds placeholder words, and listens to a source as a
  // page would wire it.
  beforeEach(() => {
    stage = document.createElement('div')
    stage.innerHTML = `
      <progress-dialog>
        <span slot="loadstart">foo</span>
        <span slot="progress">bar</span>
        <span slot="error">baz</span>
        <span slot="retry">qux</span>
      </progress-dialog>
    `
    document.body.append(stage)

    element = stage.querySelector('progress-dialog')
    source = new EventTarget()

    for (const type of ProgressDialog.events)
      source.addEventListener(type, element)
  })

  afterEach(() => stage.remove())

  describe('an error', () => {
    it('keeps the page blocked', () => {
      source.dispatchEvent(new ProgressEvent('loadstart'))
      source.dispatchEvent(new ProgressEvent('error'))

      expect(document.elementFromPoint(1, 1)).to.equal(element)
    })

    it('focuses the retry button', () => {
      source.dispatchEvent(new ProgressEvent('loadstart'))
      source.dispatchEvent(new ProgressEvent('error'))

      expect(element.shadowRoot.activeElement)
        .to.equal(element.shadowRoot.querySelector('button'))
    })

    it('shows the error', async () => {
      source.dispatchEvent(new ProgressEvent('loadstart'))
      source.dispatchEvent(new ProgressEvent('error'))
      await Promise.all(
        element.shadowRoot.querySelector('dialog').getAnimations()
          .map(animation => animation.finished)
      )

      expect(
        element.querySelector('[slot="error"]')
          .checkVisibility({ opacityProperty: true, visibilityProperty: true })
      ).to.be.true
    })

    it('hides the start caption', () => {
      source.dispatchEvent(new ProgressEvent('loadstart'))
      source.dispatchEvent(new ProgressEvent('error'))

      expect(
        element.querySelector('[slot="loadstart"]')
          .checkVisibility({ visibilityProperty: true })
      ).to.be.false
    })

    it('hides the progress caption', () => {
      source.dispatchEvent(new ProgressEvent('loadstart'))
      source.dispatchEvent(new ProgressEvent('progress', {
        lengthComputable: true, loaded: 240, total: 400
      }))
      source.dispatchEvent(new ProgressEvent('error'))

      expect(
        element.querySelector('[slot="progress"]')
          .checkVisibility({ visibilityProperty: true })
      ).to.be.false
    })

    it('shows the retry button', async () => {
      source.dispatchEvent(new ProgressEvent('loadstart'))
      source.dispatchEvent(new ProgressEvent('error'))
      await Promise.all(
        element.shadowRoot.querySelector('dialog').getAnimations()
          .map(animation => animation.finished)
      )

      expect(
        element.querySelector('[slot="retry"]')
          .checkVisibility({ opacityProperty: true, visibilityProperty: true })
      ).to.be.true
    })

    it('keeps the bar in place', () => {
      source.dispatchEvent(new ProgressEvent('loadstart'))

      const bar = element.shadowRoot.querySelector('progress')
      const top = bar.getBoundingClientRect().top

      source.dispatchEvent(new ProgressEvent('error'))

      expect(bar.getBoundingClientRect().top).to.equal(top)
    })

    it('stops the bar', () => {
      source.dispatchEvent(new ProgressEvent('loadstart'))
      source.dispatchEvent(new ProgressEvent('error'))

      expect(
        element.shadowRoot.querySelector('progress')
          .matches(':indeterminate')
      ).to.be.false
    })

    describe('before any start', () => {
      it('blocks the page', () => {
        source.dispatchEvent(new ProgressEvent('error'))

        expect(document.elementFromPoint(1, 1)).to.equal(element)
      })

      it('shows the error', async () => {
        source.dispatchEvent(new ProgressEvent('error'))
        await Promise.all(
          element.shadowRoot.querySelector('dialog').getAnimations()
            .map(animation => animation.finished)
        )

        expect(
          element.querySelector('[slot="error"]')
            .checkVisibility({
              opacityProperty: true, visibilityProperty: true
            })
        ).to.be.true
      })
    })

    describe('the retry button pressed', () => {
      it('reports a retry', () => {
        let retried = false

        element.addEventListener('retry', () => (retried = true))
        source.dispatchEvent(new ProgressEvent('loadstart'))
        source.dispatchEvent(new ProgressEvent('error'))
        element.shadowRoot.querySelector('button').click()

        expect(retried).to.be.true
      })
    })

    describe('a retry', () => {
      it('hides the error', () => {
        source.dispatchEvent(new ProgressEvent('loadstart'))
        source.dispatchEvent(new ProgressEvent('error'))
        source.dispatchEvent(new ProgressEvent('loadstart'))

        expect(
          element.querySelector('[slot="error"]')
            .checkVisibility({ visibilityProperty: true })
        ).to.be.false
      })

      it('hides the retry button', () => {
        source.dispatchEvent(new ProgressEvent('loadstart'))
        source.dispatchEvent(new ProgressEvent('error'))
        source.dispatchEvent(new ProgressEvent('loadstart'))

        expect(
          element.querySelector('[slot="retry"]')
            .checkVisibility({ visibilityProperty: true })
        ).to.be.false
      })

      it('shows the start caption', async () => {
        source.dispatchEvent(new ProgressEvent('loadstart'))
        source.dispatchEvent(new ProgressEvent('error'))
        source.dispatchEvent(new ProgressEvent('loadstart'))
        await Promise.all(
          element.shadowRoot.querySelector('dialog').getAnimations()
            .map(animation => animation.finished)
        )

        expect(
          element.querySelector('[slot="loadstart"]')
            .checkVisibility({
              opacityProperty: true, visibilityProperty: true
            })
        ).to.be.true
      })

      it('shows the bar without a value', () => {
        source.dispatchEvent(new ProgressEvent('loadstart'))
        source.dispatchEvent(new ProgressEvent('progress', {
          lengthComputable: true, loaded: 240, total: 400
        }))
        source.dispatchEvent(new ProgressEvent('error'))
        source.dispatchEvent(new ProgressEvent('loadstart'))

        expect(
          element.shadowRoot.querySelector('progress')
            .matches(':indeterminate')
        ).to.be.true
      })
    })
  })

  describe('a timeout', () => {
    it('shows the error', async () => {
      source.dispatchEvent(new ProgressEvent('loadstart'))
      source.dispatchEvent(new ProgressEvent('timeout'))
      await Promise.all(
        element.shadowRoot.querySelector('dialog').getAnimations()
          .map(animation => animation.finished)
      )

      expect(
        element.querySelector('[slot="error"]')
          .checkVisibility({ opacityProperty: true, visibilityProperty: true })
      ).to.be.true
    })

    it('shows the retry button', async () => {
      source.dispatchEvent(new ProgressEvent('loadstart'))
      source.dispatchEvent(new ProgressEvent('timeout'))
      await Promise.all(
        element.shadowRoot.querySelector('dialog').getAnimations()
          .map(animation => animation.finished)
      )

      expect(
        element.querySelector('[slot="retry"]')
          .checkVisibility({ opacityProperty: true, visibilityProperty: true })
      ).to.be.true
    })
  })
})
