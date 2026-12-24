import { printString } from 'agast';
import { on, send, signal } from '../../components/signal.js';

export function* __Command({ command }) {
  let expanded = signal(false);

  yield '<span { class: "command" }>';
  // let { mousedown } = yield '<*node " " { class: "gap" } @{ mousedown } />';
  // if (expanded()) {
  //   yield '<*span "expanded" />';
  // }
  if (command()) {
    yield printString(command());
  }
  yield '</>';

  // on(mousedown, (e) => {
  //   e.preventDefault();

  //   send(expanded, !expanded());
  // });
}

let Command = ({ props }) => {
  return {
    [Symbol.iterator]() {
      return __Command(props);
    },
  };
};

export default Command;
