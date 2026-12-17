import { printString } from 'agast';
import './URL.css';
import PathSegment from './PathSegment.js';
import { getContext } from '../signal.js';
import { arrayValues } from '@bablr/stream-helpers';

export function* __URL({ focusedApp, cwd }) {
  yield '<span { class: "url" }>';
  yield '<span { class: "segment os-segment" }>';
  yield '"far"';
  yield '</>';

  yield '<span { class: "segment app-segment" }>';
  if (focusedApp()) {
    yield printString(focusedApp().name);
  }

  for (let segment of arrayValues(cwd())) {
    yield* ['<(PathSegment)>', PathSegment(segment), '</>'];
  }

  yield '</>';
  yield '</>';
}

let URL =
  () =>
  ({ ctx: { focusedApp, cwd } }) => {
    return __URL({ focusedApp, cwd });
  };

export default URL;
