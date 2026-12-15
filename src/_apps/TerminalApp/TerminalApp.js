import './TerminalApp.css';
import { batch, getContext, on, send, signal } from '../../components/signal.js';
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

export function* __TerminalApp({ fs, cwd, command, evaluations, existingTree, keydown }) {
  // prettier-ignore
  {
    yield '<div { class: "terminal-app" }>';
    if (BList.getSize(evaluations())) {
      // use solid component developed for tree view?
      // it could incrementally redraw a btree
      for (let { command } of BList.traverse(evaluations())) {
        yield    '<(Evaluation)>'; yield Evaluation({ command, run: true, fs, cwd }); yield '</>';
      }
    }

    yield '<(Evaluation)>';
    yield Evaluation({ command, run: false, fs, cwd });
    yield '</>';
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
              fs: () => {
                throw new Error();
              },
              cwd: () => {
                throw new Error();
              },
              command: () => command_,
              result: null,
            }),
            newEvaluations,
          );
        }

        newEvaluations = BList.push(
          freezeRecord({
            fs,
            cwd,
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
}

let TerminalApp = ({ keydown }) => {
  let command = signal('');
  // let command = signal(
  //   buildNode(['<_Expression>', buildNode(['_:', '', '', '', buildNode(['<//>'])])]),
  // );
  let evaluations = signal(BList.fromValues([]));

  return (_node, existingTree) => {
    let { fs, cwd } = getContext();

    return __TerminalApp({ fs, cwd, keydown, command, evaluations, existingTree });
  };
};

export default freezeRecord({ name: 'terminal', component: TerminalApp });
