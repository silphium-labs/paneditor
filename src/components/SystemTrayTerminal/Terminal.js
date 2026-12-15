import TerminalApp from '../../_apps/TerminalApp/TerminalApp.js';

import './Terminal.css';
import { getContext, on, send } from '../signal.js';
import { jsx } from '../../helpers.js';

export function* __Terminal({ activeApp }) {
  let { click } = yield* jsx(
    '<span { class: "terminal" } @{click}>',
    '<span { class: "icon" }>',
    '</>',
    '</>',
  );

  on(click, () => {
    send(activeApp, TerminalApp);
  });
}

let Terminal = () => () => {
  let { activeApp } = getContext();

  return __Terminal({ activeApp });
};

export default Terminal;
