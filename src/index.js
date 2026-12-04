/* @refresh reload */
/* global document window globalThis */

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

let { body } = document;
let root = document.getElementById('root');

body.addEventListener('keydown', (e) => {
  send(keydown, buildEventFacade(e));
});

body.addEventListener('keyup', (e) => {
  send(keyup, buildEventFacade(e));
});

window.addEventListener('drop', (e) => {
  e.preventDefault();
});

window.addEventListener('dragover', (e) => {
  e.preventDefault();
  // if (!dropZone.contains(e.target)) {
  e.dataTransfer.dropEffect = 'copy';
  // }
});

render([`<(System) { class: 'success' }>`, System({ keydown, keyup }), '</>'], root);
