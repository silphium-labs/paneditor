/* global window */

// import emptyStack from '@iter-tools/imm-stack';
// import joinWith from 'iter-tools-es/methods/join-with';
// import find from 'iter-tools-es/methods/find';
import {
  createEffect,
  createRoot,
  useContext,
  runWithOwner,
  getOwner,
  createSignal,
} from 'solid-js';
import { streamParse } from 'bablr';
import * as Tags from 'agast/node';

import classNames from 'classnames';
// import { evaluateIO } from '@bablr/io-vm-web';
import {
  SelectionContext,
  DocumentContext,
  BABLRContext,
  StoreContext,
  EditContext,
  nodeBindings,
} from '../../state/store.js';
// import {
//   buildStubNode,
//   printReferenceTag,
//   streamFromTree,
//   traverseProperties,
//   buildGapTag,
//   evaluateReturnSync,
//   createNode,
//   buildLiteralTag,
//   treeFromStreamSync as treeFromStream,
// } from '@bablr/agast-helpers/tree';
import { isGapNode, isNullNode, Path, TagPath } from '@bablr/agast-helpers/path';
// import * as btree from '@bablr/agast-helpers/btree';
import {
  ReferenceTag,
  OpenTag,
  CloseTag,
  LiteralTag,
  GapTag,
  ShiftTag,
} from '@bablr/agast-helpers/symbols';
import { debugEnhancers } from '@bablr/helpers/enhancers';

import './Editor.css';
import { m } from '@bablr/helpers/grammar';
import { freezeRecord } from '@bablr/agast-helpers/object';
// import { sourceFromTokenStream } from '@bablr/helpers/source';
// import { buildString } from '@bablr/helpers/builders';

let setNodeSignals = new WeakMap();

// TODO this is a horrible horrible hack
// we need to manage ownership better to keep the nodes alive only as long as they are really used
let solidRoot;
createRoot(() => {
  solidRoot = getOwner();
});

function* ancestors(node) {
  let parent = node;
  while (parent && nodeBindings.has(parent)) {
    yield parent;
    parent = parent.parentNode;
  }
}

const computeStartPos = (node, widths) => {};

let matcher = m`<_Expression />`;

export const getWidth = (node) => {
  if (isGapNode(node)) return 1;
  if (isNullNode(node)) return 0;

  return node.isToken
    ? [...Tags.traverseChildren(node)].reduce((w, tag) => {
        switch (tag.type) {
          case LiteralTag:
            return w + tag.value.length;
          case ReferenceTag:
            throw new Error('unimplemented');
          default:
            return w;
        }
      }, 0)
    : reduceNode(
        node,
        (sum, node) => {
          return sum + getWidth(node);
        },
        0,
      );
};

const reduceNode = (node, reducer, initialValue) => {
  let acc = initialValue;
  for (const childNode of traverseProperties(node.properties)) {
    acc = reducer(acc, childNode);
  }
  return acc;
};

function* __Editor() {
  // let { selectionRoot, selectedRange, setSelectedRange } = useContext(SelectionContext);
  // let { document, setDocument } = useContext(DocumentContext);
  // let { store, setStore } = useContext(StoreContext);
  // let { widths, editStates } = useContext(EditContext);
  // let bablrContext = useContext(BABLRContext);

  // createEffect(() => {
  //   if (!store.editing) {
  //     window.getSelection().removeAllRanges();
  //   }
  // });

  // let fragment = () => {
  //   let stack = emptyStack.push({ type: null, node: null, fragment: null });

  //   let tagPath = TagPath.from(Path.from(document()), 0);

  //   while (tagPath) {
  //     let { tag, path } = tagPath;

  //     if (tag.type === OpenTag) {
  //       let { path, node } = tagPath;
  //       let { type, flags } = tag.value;

  //       let existingHtmlNode = nodeBindings.get(node);

  //       if (existingHtmlNode) {
  //         stack.value.fragment = [stack.value.fragment, existingHtmlNode];
  //         tagPath = TagPath.from(path, -1);
  //       } else {
  //         stack = stack.push({
  //           type,
  //           node,
  //           fragment: [],
  //         });
  //       }
  //     }

  //     if (tag.type === LiteralTag) {
  //       let { value } = tag;
  //       stack = stack.replace({
  //         node: stack.value.node,
  //         type: stack.value.type,
  //         fragment: [
  //           stack.value.fragment,
  //           [...joinWith(<br />, value.replace(/ /g, '\u00a0').split('\n'))],
  //         ],
  //       });
  //     }

  //     if (tag.type === GapTag) {
  //       let { node: ownNode, reference } = path;

  //       // prettier-ignore
  //       let span = runWithOwner(solidRoot, () => {
  //         return (
  //           <span
  //             class={classNames({ node: true, gap: true, selected: selectionRoot() === ownNode })}
  //             data-path={printReferenceTag(reference).slice(0, -1)}
  //           >&nbsp;&nbsp;</span>
  //         );
  //       });

  //       nodeBindings.set(ownNode, span);
  //       nodeBindings.set(span, ownNode);
  //       widths.set(ownNode, 1);

  //       stack.value.fragment = (
  //         <>
  //           {stack.value.fragment}
  //           {span}
  //         </>
  //       );
  //     }

  //     if (tag.type === CloseTag) {
  //       let doneFrame = stack.value;
  //       stack = stack.pop();

  //       let fragment;

  //       if (path.depth) {
  //         let { reference } = path;

  //         let { 0: node, 1: setNode } = createSignal(doneFrame.node);

  //         let span = runWithOwner(solidRoot, () => {
  //           let referenceAttributes = {
  //             'data-type': node()?.type.description,
  //             'data-path': printReferenceTag(reference).slice(0, -1),
  //           };

  //           let selected = () => {
  //             return selectionRoot() === node();
  //           };

  //           let highlighted = () => {
  //             return (
  //               !selected() &&
  //               selectedRange()[0] === selectedRange()[1] &&
  //               nodeBindings.get(selectedRange()[0]) === node()
  //             );
  //           };

  //           let contentEditable = () =>
  //             selected() && store.editing && node().isToken ? { contenteditable: true } : {};

  //           let draggable = () =>
  //             !store.editing && selected() && store.selectionState === 'selected'
  //               ? { draggable: true }
  //               : {};

  //           let dragging = () => selected() && !!store.dragSource;

  //           return (
  //             <span
  //               {...referenceAttributes}
  //               {...contentEditable()}
  //               {...draggable()}
  //               class={classNames({
  //                 node: true,
  //                 escape: reference.value.name === '@',
  //                 token: node().isToken,
  //                 trivia: reference.value.name === '#',
  //                 hasGap: node().flags.hasGap,
  //                 selected: selected(),
  //                 highlighted: highlighted(),
  //                 dragging: dragging(),
  //               })}
  //             >
  //               {doneFrame.fragment}
  //             </span>
  //           );
  //         });

  //         nodeBindings.set(doneFrame.node, span);
  //         nodeBindings.set(span, doneFrame.node);
  //         setNodeSignals.set(span, setNode);
  //         widths.set(doneFrame.node, getWidth(doneFrame.node));

  //         fragment = span;
  //       } else {
  //         ({ fragment } = doneFrame);

  //         // capture the return value (an empty stack doesn't hold any data)
  //       }

  //       stack.value.fragment = (
  //         <>
  //           {stack.value.fragment}
  //           {fragment}
  //         </>
  //       );
  //     }

  //     tagPath = tagPath.nextUnshifted;
  //   }

  //   return stack.value.fragment;
  // };

  yield '<div { class: "editor-app" }>';
  // {fragment()}
  yield '"Editor"';
  yield '</>';
}

let EditorApp = ({ fs }) => {
  return {
    [Symbol.iterator]() {
      return __Editor({ fs });
    },
  };
};

export default freezeRecord({ name: 'editor', component: EditorApp });
