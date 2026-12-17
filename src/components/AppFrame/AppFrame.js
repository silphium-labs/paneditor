import { arrayValues } from '@bablr/agast-helpers/object';
import './AppFrame.css';
import { on, send, signal } from '../signal.js';

let propsByApp = new WeakMap();

let buildKeySignal = (app, focusedApp, sourceSignal) => {
  let derivedSignal = signal();

  on(sourceSignal, (e) => {
    if (focusedApp() === app) {
      send(derivedSignal, e);
    }
  });

  return derivedSignal;
};

// prettier-ignore
let AppFrame = ({ keydown, keyup }) => function* ({ ctx }) {
  let { activeApps, focusedApp } = ctx;
  yield '<div { class: "appFrame" }>';
  yield '<div { class: "jail" }>';
  for (let app of arrayValues(activeApps())) {
    // send a derived signal
    // keep the derived signals stable with respect to the originals

    let props = propsByApp.get(app);
    let keydown_ = keydown;
    let keyup_ = keyup;

    if (!props) {
      let keydown = buildKeySignal(app, focusedApp, keydown_);
      let keyup = buildKeySignal(app, focusedApp, keyup_);
      propsByApp.set(props = { keydown, keyup })
    }

    yield '<(App)>';
    yield app.component(props);
    yield '</>';
  }
  yield '</>';
  yield '</>';
}

export default AppFrame;
