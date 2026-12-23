/* globalThis */

import { enableDragDropTouch } from 'drag-drop-touch';

import './index.css';
import { buildNode, printTag } from 'agast';
import { render } from './components/jsx.js';
import System from './components/System/System.js';
import { on } from './components/signal.js';

globalThis.printTag = printTag;

enableDragDropTouch();

function* Body() {
  let { keydown, keyup, drop, dragover } = yield `<body @{ keydown, keyup, drop, dragover }>`;
  yield* [`<(System)>`, System, { keydown, keyup }, '</>'];
  yield '</>';

  on(drop, (e) => {
    e.preventDefault();
  });

  on(dragover, (e) => {
    e.preventDefault();
    //   // if (!dropZone.contains(e.target)) {
    //   e.dataTransfer.dropEffect = 'copy';
    //   // }
  });
}

render(buildNode(['<(Body)>', Body, {}, {}, '', '</>']));
