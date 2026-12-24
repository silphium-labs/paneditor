import TerminalApp from '../../_apps/TerminalApp/TerminalApp.js';

import './Terminal.css';
import { on, send } from '../signal.js';
import { jsx } from '../../helpers.js';
import { setAdd } from '@bablr/agast-helpers/object';

export function* __Terminal({ activeApps, focusedApp }) {
  let { click } = yield* jsx(
    '<span { class: "terminal" } @{click}>',
    '<span { class: "icon" }>',
    '</>',
    '</>',
  );

  on(click, () => {
    send(activeApps, setAdd(activeApps(), TerminalApp));
    send(focusedApp, TerminalApp);
  });
}

let Terminal = ({ ctx: { activeApps, focusedApp } }) => {
  return {
    [Symbol.iterator]() {
      return __Terminal({ activeApps, focusedApp });
    },
  };
};

export default Terminal;
