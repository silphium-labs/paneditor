import './Editor.css';
import { on, send } from '../signal.js';
import { jsx } from '../../helpers.js';
import EditorApp from '../../_apps/EditorApp/Editor.js';
import { setAdd } from '@bablr/agast-helpers/object';

export function* __Editor({ activeApps, focusedApp }) {
  let { click } = yield* jsx(
    '<span { class: "editor-tray" } @{click}>',
    '<span { class: "icon" }>',
    '</>',
    '</>',
  );

  on(click, () => {
    send(activeApps, setAdd(activeApps(), EditorApp));
    send(focusedApp, EditorApp);
  });
}

let Editor = ({ ctx: { activeApps, focusedApp } }) => {
  return {
    [Symbol.iterator]() {
      return __Editor({ activeApps, focusedApp });
    },
  };
};

export default Editor;
