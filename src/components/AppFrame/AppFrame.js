import { arrayValues } from '@bablr/agast-helpers/object';
import './AppFrame.css';
import { on, send, signal } from '../signal.js';

let metaByApp = new WeakMap();

let buildKeySignal = (app, focusedApp, sourceSignal) => {
  let derivedSignal = signal();

  return derivedSignal;
};

// prettier-ignore
let AppFrame = ({ keydown, keyup }) => function* ({ ctx }) {
  let { activeApps, focusedApp } = ctx;
  yield '<div { class: "appFrame" }>';
  yield '<div { class: "jail" }>';
  for (let app of arrayValues(activeApps())) {
    let meta = metaByApp.get(app);

    if (!meta) {
      let keydown_ = buildKeySignal(app, focusedApp, keydown);
      let keyup_ = buildKeySignal(app, focusedApp, keyup);
      let signals = { keydown: keydown_, keyup: keyup_ };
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

  on(keydown, (e) => {
    let { signals } = metaByApp.get(focusedApp());

    send(signals.keydown, e);
  });

  on(keyup, (e) => {
    let { signals } = metaByApp.get(focusedApp());

    send(signals.keyup, e);
  });
}

export default AppFrame;
