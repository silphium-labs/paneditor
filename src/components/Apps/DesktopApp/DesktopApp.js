import './DesktopApp.css';
import { on } from '../../signal.js';
import { get } from '@bablr/agast-helpers/path';
import { parseTag, printString } from 'agast';
import * as Node from 'agast/node';

export function* __DesktopApp({ fs }) {
  let folder = get('Desktop', fs());

  let { drop } = yield '<div { class: "desktop-app" } @{ drop }>';
  for (let property of Node.traverseChildren(folder)) {
    let ref = parseTag(property[0]);

    yield '<div>';
    yield printString(ref.value.name);
    yield '</>';
  }
  yield '</>';

  on(drop, () => {
    debugger;
  });
}

let DesktopApp =
  ({ fs }) =>
  () =>
    __DesktopApp({ fs });

export default DesktopApp;
