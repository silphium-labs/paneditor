import { printString } from 'agast';
import './URL.css';

export function* __URL({ activeApp }) {
  yield '<span { class: "url" }>';
  yield '<span { class: "segment os-segment" }>';
  yield '"far"';
  yield '</>';

  yield '<span { class: "segment app-segment" }>';
  if (activeApp()) {
    yield printString(activeApp().name);
  }
  yield '</>';
  yield '</>';
}

let URL =
  ({ activeApp }) =>
  () =>
    __URL({ activeApp });

export default URL;
