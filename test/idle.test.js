import { ProgressDialog } from '../index.js'

describe('when idle', () => {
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

  it('leaves the page free', () => {
    expect(document.elementFromPoint(1, 1)).to.not.equal(element)
  })

  it('shows nothing', () => {
    expect(
      [...element.children].some(child =>
        child.checkVisibility({ visibilityProperty: true }))
    ).to.be.false
  })

  describe('between two boxes', () => {
    it('takes no place', () => {
      const before = document.createElement('div')
      const after = document.createElement('div')

      stage.style.cssText =
        'display: flex; flex-direction: column; gap: 20px'
      stage.prepend(before)
      stage.append(after)

      expect(
        after.getBoundingClientRect().top -
          before.getBoundingClientRect().bottom
      ).to.equal(20)
    })
  })

  describe('progress reported', () => {
    it('leaves the page free', () => {
      source.dispatchEvent(new ProgressEvent('progress', {
        lengthComputable: true, loaded: 240, total: 400
      }))

      expect(document.elementFromPoint(1, 1)).to.not.equal(element)
    })
  })

  describe('an unknown event', () => {
    it('leaves the page free', () => {
      source.addEventListener('foo', element)
      source.dispatchEvent(new Event('foo'))

      expect(document.elementFromPoint(1, 1)).to.not.equal(element)
    })
  })
})
