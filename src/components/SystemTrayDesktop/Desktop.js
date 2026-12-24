import './Desktop.css';
import { on, send } from '../signal.js';
import { jsx } from '../../helpers.js';
import DesktopApp from '../../_apps/DesktopApp/DesktopApp.js';
import { setAdd } from '@bablr/agast-helpers/object';

export function* __Desktop({ activeApps, focusedApp }) {
  let { click } = yield* jsx(
    '<span { class: "desktop" } @{click}>',
    '<span { class: "desk" }>',
    '</>',
    '</>',
  );

  on(click, () => {
    send(activeApps, setAdd(activeApps(), DesktopApp));
    send(focusedApp, DesktopApp);
  });
}

let Desktop = ({ ctx: { activeApps, focusedApp } }) => {
  return {
    [Symbol.iterator]() {
      return __Desktop({ activeApps, focusedApp });
    },
  };
};

export default Desktop;
