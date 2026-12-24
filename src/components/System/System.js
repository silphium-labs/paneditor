import { freezeRecord } from '@bablr/agast-helpers/object';
import { treeFromString } from '@bablr/agast-helpers/tree';
import { streamFromTree } from '@bablr/agast-helpers/stream';

import { signal } from '../signal.js';
import SystemTray from '../SystemTray/SystemTray.js';
import AppFrame from '../AppFrame/AppFrame.js';

import './System.css';

let defaultFs = treeFromString(`
  <Directory>
    Desktop:
    <Directory>
      foo: <File "Foo file content" />
      bar: <File "Bar file content" />
    </>
  </>`);

function* Children({ children }) {
  yield* streamFromTree(children);
}

// prettier-ignore
function* __System ({ keydown, keyup }) {
  let cwd = signal(freezeRecord([]));
  let fs = signal(defaultFs);
  let activeApps = signal(freezeRecord([]));
  let focusedApp = signal(null);
  let props = {};
  let context = { activeApps, focusedApp, cwd, fs };
  
  yield '<div { class: "system" }>';
  yield* ['<(ContextProvider)>', Children, props, context];
  yield*   ['<(SystemTray)>', SystemTray, { keydown, keyup }, '</>'];
  yield*   ['<(AppFrame)>', AppFrame, { keydown, keyup }, '</>'];
  yield   '</>';
  yield '</>';
}

let System = ({ props }) => {
  return {
    [Symbol.iterator]() {
      return __System(props);
    },
  };
};

export default System;
