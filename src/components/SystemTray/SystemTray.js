// import URL from '../URL/URL.js';
import Terminal from '../SystemTrayTerminal/Terminal.js';
import Desktop from '../SystemTrayDesktop/Desktop.js';
import Clock from '../SystemTrayClock/Clock.js';
import URL from '../URL/URL.js';
import './SystemTray.css';

// prettier-ignore
let SystemTray = ({ activeApp }) => function* () {
  yield* [
   '<div { class: "systemTray" }>',
    '<div { class: "leftIcons" }>',
      '<(Terminal)>', Terminal({ activeApp }), '</>',
    '</>',
    '<(URL)>', URL({ activeApp }), '</>',
    '<div { class: "rightIcons" }>',
      // '<(AppTray)>', AppTray, '</>',
      '<(Desktop)>', Desktop({ activeApp }), '</>',
      '<(SystemTrayClock)>', Clock(), '</>',
    '</>',
  '</>',
  ];
}

export default SystemTray;
