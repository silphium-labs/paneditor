// import URL from '../URL/URL.js';
import Terminal from '../SystemTrayTerminal/Terminal.js';
import Desktop from '../SystemTrayDesktop/Desktop.js';
import Clock from '../SystemTrayClock/Clock.js';
import URL from '../URL/URL.js';
import './SystemTray.css';

// prettier-ignore
let SystemTray = ({ activeApp }) => function* () {
  yield '<div { class: "systemTray" }>';
  yield  '<div { class: "leftIcons" }>';
  yield*    ['<(Terminal)>', Terminal({ activeApp }), '</>'];
  yield  '</>';
  yield*  ['<(URL)>', URL({ activeApp }), '</>'];
  yield  '<div { class: "rightIcons" }>';
      // '<(AppTray)>', AppTray, '</>';
  yield*    ['<(Desktop)>', Desktop({ activeApp }), '</>'];
  yield*    ['<(SystemTrayClock)>', Clock(), '</>'];
  yield  '</>';
  yield '</>';
}

export default SystemTray;
