import { arrayValues } from '@bablr/agast-helpers/object';
import './AppFrame.css';
import { on, send, signal } from '../signal.js';

let metaByApp = new WeakMap();

// prettier-ignore
let AppFrame = ({ keydown, keyup }) => function* ({ ctx }) {
  let { activeApps, focusedApp } = ctx;
  yield '<div { class: "appFrame" }>';
  yield '<div { class: "jail" }>';
  for (let app of arrayValues(activeApps())) {
    let meta = metaByApp.get(app);

    if (!meta) {
      let signals = { keydown: signal(), keyup: signal() };
      let component = app.component(signals);

      meta = { component, signals }
      metaByApp.set(app, meta);
    }

    yield '<div { class: "app" }>';
      yield* ['<(App)>', meta.component, '</>'];
    yield '</>';
  }
  yield '</>';
  yield '</>';

  let focused = focusedApp();

  on(keydown, (e) => {
    if (focused) send(metaByApp.get(focused).signals.keydown, e);
  });

  on(keyup, (e) => {
    if (focused) send(metaByApp.get(focused).signals.keyup, e);
  });
}

export default AppFrame;
