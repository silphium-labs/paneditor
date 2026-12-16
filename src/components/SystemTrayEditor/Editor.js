import './Editor.css';
import { getContext, on, send } from '../signal.js';
import { jsx } from '../../helpers.js';
import EditorApp from '../../_apps/EditorApp/Editor.js';

export function* __Editor({ activeApp }) {
  let { click } = yield* jsx(
    '<span { class: "editor-tray" } @{click}>',
    '<span { class: "icon" }>',
    '</>',
    '</>',
  );

  on(click, () => {
    send(activeApp, EditorApp);
  });
}

let Editor = () => () => {
  let { activeApp } = getContext();

  return __Editor({ activeApp });
};

export default Editor;
