[![tests][badge]][workflow]

A generic, semantic and platform-centric progress element,
driven via standard [WHATWG Progress Events][events]

<img src="docs/hero.svg" width="976"
  alt="A progress bar over a blurred page: it sweeps, then fills, and
  the page clears. The next load fails: the bar stops and turns red,
  above an error and a retry button.">

**note:** the [demo][demo] simulates a load sequence; every second run
fails intentionally, to demonstrate an error state.

## Why

Because it aims to [*suck less*][suckless], by inventing less:

- it's a [web component][components], not a flavor-of-the-week framework
- it's built on a real `<progress>` and `<dialog>`, not imitations
- it's semantic, unobtrusive and [obsessively platform-first][platform]
- it's kinda... almost done and cut out for you

Most importantly, it follows the actual [Progress Events][events] spec,
so if you're doing progress right, it plays ball ⚾

## Usage

Grab the package:

```sh
npm i nicholaswmin/progress-dialog
```

then add your own words for its states, in `slot`s:

```html
<style>
  /* Its words stay unseen until the element is defined. */
  progress-dialog:not(:defined) { display: none }
</style>

<progress-dialog>
  <span slot="loadstart">working on foo, who knows how long</span>
  <span slot="progress">working on bar, end in sight</span>
  <span slot="error">oops, we couldn't do that bar thing</span>
  <span slot="retry">retry</span>
</progress-dialog>
```

then hook it up to any [`EventTarget`][target] that fires
[progress events][events], e.g. an [`XMLHttpRequest`][xhr]:

```html
<script type="module">
  import { ProgressDialog } from './node_modules/progress-dialog/index.js'

  const dialog = document.querySelector('progress-dialog')
  const request = new XMLHttpRequest()

  // The element is the listener of the request's progress events.
  for (const type of ProgressDialog.events.filter(type => type !== 'load'))
    request.addEventListener(type, dialog)

  // XHR reports HTTP errors as a load, so that one is passed on by hand.
  request.addEventListener('load', event => dialog.handleEvent(
    request.status < 400 ? event : new ProgressEvent('error')))

  // After a failure the page stays blocked until a new load starts.
  dialog.addEventListener('retry', location.reload.bind(location))

  request.open('GET', '/a-large-file')
  request.send()
</script>
```

It blocks the page from `loadstart` until `load` or `abort`. After
`error` or `timeout` it stays, with the error and the retry button.

## Test

Run:

```sh
npx -y http-server -c-1 -o /test/
```

or just visit the [published tests][pub-test]

**note:** The tab must stay visible since every test waits one
animation frame.

## License

[MIT][license] © [nicholaswmin][author]

[demo]: https://nicholaswmin.github.io/progress-dialog/docs/
[pub-test]: https://nicholaswmin.github.io/progress-dialog/test/
[events]: https://xhr.spec.whatwg.org/#interface-progressevent
[target]: https://developer.mozilla.org/en-US/docs/Web/API/EventTarget
[xhr]: https://developer.mozilla.org/en-US/docs/Web/API/XMLHttpRequest
[components]: https://developer.mozilla.org/en-US/docs/Web/API/Web_components
[platform]: https://www.w3.org/TR/design-principles/
[suckless]: https://suckless.org/philosophy/
[license]: LICENSE
[author]: https://github.com/nicholaswmin
[badge]: https://github.com/nicholaswmin/progress-dialog/actions/workflows/test.yml/badge.svg
[workflow]: https://github.com/nicholaswmin/progress-dialog/actions/workflows/test.yml
