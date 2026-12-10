/* globalThis */

import { enableDragDropTouch } from 'drag-drop-touch';

import './index.css';
import { printTag } from 'agast';
import { buildEventFacade, render } from './components/jsx.js';
import System from './components/System/System.js';
import { send, signal } from './components/signal.js';

globalThis.printTag = printTag;

enableDragDropTouch();

let keydown = signal();
let keyup = signal();

// body.addEventListener('keydown', (e) => {
//   send(keydown, buildEventFacade(e));
// });

// body.addEventListener('keyup', (e) => {
//   send(keyup, buildEventFacade(e));
// });

// body.addEventListener('drop', (e) => {
//   e.preventDefault();
// });

// body.addEventListener('dragover', (e) => {
//   e.preventDefault();
//   // if (!dropZone.contains(e.target)) {
//   e.dataTransfer.dropEffect = 'copy';
//   // }
// });

// somehow we are ending up with <body> </body>
// it's not there in view-source

function* Body() {
  let { keydown, keyup } = yield `<body @{ keydown, keyup }>`;
  yield `<(System)>`;
  yield System({ keydown, keyup });
  yield '</>';
  debugger;
  // yield '</>';
}

render(Body());
