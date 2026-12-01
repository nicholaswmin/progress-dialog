import { ProgressDialog } from '../index.js'

describe('while loading', () => {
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

  describe('started', () => {
    it('blocks the page', () => {
      source.dispatchEvent(new ProgressEvent('loadstart'))

      expect(document.elementFromPoint(1, 1)).to.equal(element)
    })

    it('shows the start caption', async () => {
      source.dispatchEvent(new ProgressEvent('loadstart'))
      await Promise.all(
        element.shadowRoot.querySelector('dialog').getAnimations()
          .map(animation => animation.finished)
      )

      expect(
        element.querySelector('[slot="loadstart"]')
          .checkVisibility({ opacityProperty: true, visibilityProperty: true })
      ).to.be.true
    })

    it('hides the progress caption', () => {
      source.dispatchEvent(new ProgressEvent('loadstart'))

      expect(
        element.querySelector('[slot="progress"]')
          .checkVisibility({ visibilityProperty: true })
      ).to.be.false
    })

    it('hides the error', () => {
      source.dispatchEvent(new ProgressEvent('loadstart'))

      expect(
        element.querySelector('[slot="error"]')
          .checkVisibility({ visibilityProperty: true })
      ).to.be.false
    })

    it('hides the retry button', () => {
      source.dispatchEvent(new ProgressEvent('loadstart'))

      expect(
        element.querySelector('[slot="retry"]')
          .checkVisibility({ visibilityProperty: true })
      ).to.be.false
    })

    it('shows the bar without a value', () => {
      source.dispatchEvent(new ProgressEvent('loadstart'))

      expect(
        element.shadowRoot.querySelector('progress')
          .matches(':indeterminate')
      ).to.be.true
    })

    it('takes the focus', () => {
      source.dispatchEvent(new ProgressEvent('loadstart'))

      expect(document.activeElement).to.equal(element)
    })

    it('shows the bar', async () => {
      source.dispatchEvent(new ProgressEvent('loadstart'))
      await Promise.all(
        element.shadowRoot.querySelector('dialog').getAnimations()
          .map(animation => animation.finished)
      )

      expect(
        element.shadowRoot.querySelector('progress')
          .checkVisibility({ opacityProperty: true, visibilityProperty: true })
      ).to.be.true
    })

    describe('a length known up front', () => {
      it('shows the bar with a value', () => {
        source.dispatchEvent(new ProgressEvent('loadstart', {
          lengthComputable: true, loaded: 0, total: 400
        }))

        expect(element.shadowRoot.querySelector('progress').position)
          .to.equal(0)
      })
    })

    describe('moved within the page', () => {
      it('keeps the page blocked', () => {
        source.dispatchEvent(new ProgressEvent('loadstart'))
        stage.append(element)

        expect(document.elementFromPoint(1, 1)).to.equal(element)
      })
    })

    describe('asked to close', () => {
      it('keeps the page blocked', () => {
        source.dispatchEvent(new ProgressEvent('loadstart'))
        element.shadowRoot.querySelector('dialog').requestClose()

        expect(document.elementFromPoint(1, 1)).to.equal(element)
      })
    })

    describe('progressing', () => {
      describe('a known length', () => {
        it('fills the bar to the share loaded', () => {
          source.dispatchEvent(new ProgressEvent('loadstart'))
          source.dispatchEvent(new ProgressEvent('progress', {
            lengthComputable: true, loaded: 240, total: 400
          }))

          expect(element.shadowRoot.querySelector('progress').position)
            .to.equal(0.6)
        })

        it('shows the progress caption', async () => {
          source.dispatchEvent(new ProgressEvent('loadstart'))
          source.dispatchEvent(new ProgressEvent('progress', {
            lengthComputable: true, loaded: 240, total: 400
          }))
          await Promise.all(
            element.shadowRoot.querySelector('dialog').getAnimations()
              .map(animation => animation.finished)
          )

          expect(
            element.querySelector('[slot="progress"]')
              .checkVisibility({
                opacityProperty: true, visibilityProperty: true
              })
          ).to.be.true
        })

        it('hides the start caption', () => {
          source.dispatchEvent(new ProgressEvent('loadstart'))
          source.dispatchEvent(new ProgressEvent('progress', {
            lengthComputable: true, loaded: 240, total: 400
          }))

          expect(
            element.querySelector('[slot="loadstart"]')
              .checkVisibility({ visibilityProperty: true })
          ).to.be.false
        })
      })

      describe('an unknown length', () => {
        it('shows the bar without a value', () => {
          source.dispatchEvent(new ProgressEvent('loadstart'))
          source.dispatchEvent(new ProgressEvent('progress', {
            lengthComputable: true, loaded: 240, total: 400
          }))
          source.dispatchEvent(new ProgressEvent('progress', {
            lengthComputable: false, loaded: 240, total: 400
          }))

          expect(
            element.shadowRoot.querySelector('progress')
              .matches(':indeterminate')
          ).to.be.true
        })
      })

      describe('a length of zero', () => {
        it('shows the bar without a value', () => {
          source.dispatchEvent(new ProgressEvent('loadstart'))
          source.dispatchEvent(new ProgressEvent('progress', {
            lengthComputable: true, loaded: 240, total: 400
          }))
          source.dispatchEvent(new ProgressEvent('progress', {
            lengthComputable: true, loaded: 0, total: 0
          }))

          expect(
            element.shadowRoot.querySelector('progress')
              .matches(':indeterminate')
          ).to.be.true
        })
      })
    })

    describe('finished', () => {
      it('frees the page', () => {
        source.dispatchEvent(new ProgressEvent('loadstart'))
        source.dispatchEvent(new ProgressEvent('load'))

        expect(document.elementFromPoint(1, 1)).to.not.equal(element)
      })

      it('returns the focus', () => {
        const button = document.createElement('button')

        stage.append(button)
        button.focus()
        source.dispatchEvent(new ProgressEvent('loadstart'))
        source.dispatchEvent(new ProgressEvent('load'))

        expect(document.activeElement).to.equal(button)
      })
    })

    describe('aborted', () => {
      it('frees the page', () => {
        source.dispatchEvent(new ProgressEvent('loadstart'))
        source.dispatchEvent(new ProgressEvent('abort'))

        expect(document.elementFromPoint(1, 1)).to.not.equal(element)
      })
    })
  })
})
