// import URL from '../URL/URL.js';
import Terminal from '../SystemTrayTerminal/Terminal.js';
import Editor from '../SystemTrayEditor/Editor.js';
import Desktop from '../SystemTrayDesktop/Desktop.js';
import Clock from '../SystemTrayClock/Clock.js';
import URL from '../URL/URL.js';
import './SystemTray.css';

// prettier-ignore
function* __SystemTray () {
  yield '<div { class: "systemTray" }>';
  yield  '<div { class: "leftIcons" }>';
  yield*    ['<(Terminal)>', Terminal, '</>'];
  yield*    ['<(Editor)>', Editor, '</>'];
  yield  '</>';
  yield*  ['<(URL)>', URL, '</>'];
  yield  '<div { class: "rightIcons" }>';
      // '<(AppTray)>', AppTray, '</>';
  yield*    ['<(Desktop)>', Desktop, '</>'];
  yield*    ['<(SystemTrayClock)>', Clock, '</>'];
  yield  '</>';
  yield '</>';
}

let SystemTray = ({ props }) => {
  return {
    [Symbol.iterator]() {
      return __SystemTray(props);
    },
  };
};

export default SystemTray;
