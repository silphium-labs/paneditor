import './TerminalApp.css';
import { batch, on, onCleanup, send, signal } from '../../components/signal.js';
import { freezeRecord } from '@bablr/agast-helpers/object';
import * as BList from '@bablr/agast-helpers/b-list';
import Evaluation from './Evaluation.js';

let applyEvent = (str, evt) => {
  let result = str || '';

  let { code, key } = evt.data;

  if (key != null) {
    result += key;
  } else if (code === 'Backspace') {
    result = result.slice(0, -1);
  }

  return result;
};

export function* __TerminalApp({ command, evaluations, prevNode, keydown }) {
  if (prevNode) {
    yield prevNode;
  } else {
    yield '<div { class: "terminal-app" }>';
    if (BList.getSize(evaluations())) {
      // use solid component developed for tree view?
      // it could incrementally redraw a btree
      for (let { command } of BList.traverse(evaluations())) {
        yield* ['<(Evaluation)>', Evaluation({ command, run: true }), '</>'];
      }
    }

    yield* ['<(Evaluation)>', Evaluation({ command, run: false }), '</>'];
    yield '</>';
  }

  on(keydown, (e) => {
    if (e.data.code === 'Enter') {
      let command_ = command();
      batch(() => {
        let newEvaluations = evaluations();

        if (BList.getSize(newEvaluations)) {
          newEvaluations = BList.replaceAt(
            -1,
            freezeRecord({
              command: () => command_,
              result: null,
            }),
            newEvaluations,
          );
        }

        newEvaluations = BList.push(
          freezeRecord({
            command: () => command_,
            result: null,
          }),
          newEvaluations,
        );

        send(evaluations, newEvaluations);
        send(command, undefined);
      });

      // return_.classList.add('running');

      // return_.classList.remove('running');
      // return_.classList.add('done');

      // if (!returnValue.success) {
      //   return_.classList.add('return', 'failed');
      // }
    } else {
      send(command, applyEvent(command(), e));
    }
  });

  onCleanup(() => {
    debugger;
  });
}

let TerminalApp = ({ keydown }) => {
  let command = signal('');
  // let command = signal(
  //   buildNode(['<_Expression>', buildNode(['_:', '', '', '', buildNode(['<//>'])])]),
  // );
  let evaluations = signal(BList.fromValues([]));

  return ({ prevNode }) => {
    return __TerminalApp({ keydown, command, evaluations, prevNode });
  };
};

export default freezeRecord({ name: 'terminal', component: TerminalApp });
