import { signal } from '../signal.js';
import SystemTray from '../SystemTray/SystemTray.js';
import AppFrame from '../AppFrame/AppFrame.js';
import './System.css';
import { freezeRecord } from '@bablr/agast-helpers/object';
import { treeFromString } from '@bablr/agast-helpers/tree';

let defaultFs = treeFromString(`
  <Directory>
    Desktop:
    <Directory>
      foo: <File "Foo file content" />
      bar: <File "Bar file content" />
    </>
  </>`);

// prettier-ignore
let System = ({ keydown, keyup }) => {
  let cwd = signal(freezeRecord([]));
  let fs = signal(defaultFs);
  let activeApps = signal(freezeRecord([]));
  let focusedApp = signal(null);
  let context = { activeApps, focusedApp, cwd, fs };

  return function* () {
    yield '<div { class: "system" }>';
    yield { context, *scope() {
      // make sure this.context works in here
      yield   '<(SystemTray)>';
      yield   SystemTray({ keydown, keyup });
      yield   '</>';
      yield   '<(AppFrame)>';
      yield   AppFrame({ keydown, keyup });
      yield   '</>';
    }};
    yield '</>';
  }

  /*
  return <div { class: "system" }>
    { context, <__>
      <(SystemTray({ keydown, keyup })) />
      <(AppFrame({ keydown, keyup })) />
    </> }
  </>
  */
}

export default System;
