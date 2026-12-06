import './AppFrame.css';

// prettier-ignore
let AppFrame = ({ keydown, keyup, cwd, fs, activeApp }) => function* () {
  yield '<div { class: "appFrame" }>';
  yield '<div { class: "jail" }>';
  if (activeApp()) {
    yield '<(App)>';
    yield activeApp().component({ cwd, fs, keydown, keyup });
    yield '</>';
  }
  yield '</>';
  yield '</>';
}

export default AppFrame;
