import TerminalApp from '../../_apps/TerminalApp/TerminalApp.js';

import './Terminal.css';
import { on, send } from '../signal.js';

export function* __Terminal({ activeApp }) {
  let { click } = yield '<span { class: "terminal" } @{click}>';
  yield '<span { class: "icon" }>';
  yield '</>';
  yield '</>';

  on(click, () => {
    debugger;
    send(activeApp, TerminalApp);
  });
}

let Terminal =
  ({ activeApp }) =>
  () =>
    __Terminal({ activeApp });

export default Terminal;
