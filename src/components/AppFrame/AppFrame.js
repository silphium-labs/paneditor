import { arrayValues } from '@bablr/agast-helpers/object';
import './AppFrame.css';
import { on, send, signal } from '../signal.js';

let metaByApp = new WeakMap();

// prettier-ignore
export function *__AppFrame({ activeApps, focusedApp, keydown, keyup }) {
  yield '<div { class: "appFrame" }>';
  yield '<div { class: "jail" }>';
  
  // how is activeApps() suppposed to get onto an owner?
  for (let app of arrayValues(activeApps())) {
    let meta = metaByApp.get(app);

    if (!meta) {
      let signals = { keydown: signal(), keyup: signal() };
      let { component } = app;

      meta = { component, signals };
      metaByApp.set(app, meta);
    }

    yield '<div { class: "app" }>';
      yield* ['<(App)>', meta.component, meta.signals, '</>'];
    yield '</>';
  }
  yield '</>';
  yield '</>';

  on(keydown, (e) => {
    if (focusedApp()) send(metaByApp.get(focusedApp()).signals.keydown, e);
  });

  on(keyup, (e) => {
    if (focusedApp()) send(metaByApp.get(focusedApp()).signals.keyup, e);
  });
}

let AppFrame = ({ ctx: { activeApps, focusedApp }, props: { keydown, keyup } }) => {
  return {
    [Symbol.iterator]() {
      return __AppFrame({ activeApps, focusedApp, keydown, keyup });
    },
  };
};

export default AppFrame;
