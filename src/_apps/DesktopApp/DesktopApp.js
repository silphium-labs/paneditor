import './DesktopApp.css';
import { on } from '../../components/signal.js';
import { get } from '@bablr/agast-helpers/path';
import { parseTag, printString } from 'agast';
import * as Node from 'agast/node';
import { freezeRecord } from '@bablr/agast-helpers/object';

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

  on(drop, (e) => {
    debugger;
  });
}

let DesktopApp = ({ ctx }) => {
  let { fs } = ctx;

  return {
    [Symbol.iterator]() {
      return __DesktopApp({ fs });
    },
  };
};

export default freezeRecord({ name: 'desktop', component: DesktopApp });
