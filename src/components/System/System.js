import { signal } from '../signal.js';
import SystemTray from '../SystemTray/SystemTray.js';
import AppFrame from '../AppFrame/AppFrame.js';
import './System.css';
import { freezeRecord } from '@bablr/agast-helpers/object';
import { treeFromString } from '@bablr/agast-helpers/tree';
import { Context } from '../jsx.js';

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
  let activeApp = signal();

  return function* () {
    yield '<(Context)>';
    yield   Context({ cwd, fs, activeApp });
    yield   '<div {class: "system"}>';
    yield     '<(SystemTray)>';
    yield     SystemTray({ keydown, keyup });
    yield     '</>';
    yield     '<(AppFrame)>';
    yield     AppFrame({ keydown, keyup });
    yield     '</>';
    yield   '</>';
    yield '</>';
  }
}

export default System;
