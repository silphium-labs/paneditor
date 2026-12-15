// import URL from '../URL/URL.js';
import Terminal from '../SystemTrayTerminal/Terminal.js';
import Editor from '../SystemTrayEditor/Editor.js';
import Desktop from '../SystemTrayDesktop/Desktop.js';
import Clock from '../SystemTrayClock/Clock.js';
import URL from '../URL/URL.js';
import './SystemTray.css';

// prettier-ignore
let SystemTray = () => function* () {
  yield '<div { class: "systemTray" }>';
  yield  '<div { class: "leftIcons" }>';
  yield*    ['<(Terminal)>', Terminal(), '</>'];
  yield*    ['<(Editor)>', Editor(), '</>'];
  yield  '</>';
  yield*  ['<(URL)>', URL(), '</>'];
  yield  '<div { class: "rightIcons" }>';
      // '<(AppTray)>', AppTray, '</>';
  yield*    ['<(Desktop)>', Desktop(), '</>'];
  yield*    ['<(SystemTrayClock)>', Clock(), '</>'];
  yield  '</>';
  yield '</>';
}

export default SystemTray;
