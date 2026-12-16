import './Desktop.css';
import { on, send } from '../signal.js';
import { jsx } from '../../helpers.js';
import DesktopApp from '../../_apps/DesktopApp/DesktopApp.js';

export function* __Desktop({ activeApp }) {
  let { click } = yield* jsx(
    '<span { class: "desktop" } @{click}>',
    '<span { class: "desk" }>',
    '</>',
    '</>',
  );

  on(click, () => {
    send(activeApp, DesktopApp);
  });
}

let Desktop =
  () =>
  ({ ctx: { activeApp } }) => {
    return __Desktop({ activeApp });
  };

export default Desktop;
