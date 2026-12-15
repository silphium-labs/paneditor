import { getContext } from '../signal.js';
import './AppFrame.css';

// prettier-ignore
let AppFrame = ({ keydown, keyup }) => function* () {
  let { activeApp } = getContext();
  yield '<div { class: "appFrame" }>';
  yield '<div { class: "jail" }>';
  if (activeApp()) {
    yield '<(App)>';
    yield activeApp().component({ keydown, keyup });
    yield '</>';
  }
  yield '</>';
  yield '</>';
}

export default AppFrame;
