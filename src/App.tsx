
import { Editor } from './editor/Editor';
import './App.css';

export default function App() {
  return (
    <div className="app">
      <header className="app-header">
        <div className="app-header__brand">
          <span className="app-header__logo">◈</span>
          <span className="app-header__name">Lexical Document Editor</span>
        </div>
        <div className="app-header__meta">
          <span className="app-header__badge">Rich Text · Tables · Math · Persistent</span>
        </div>
      </header>

      <main className="app-main">
        <Editor />
      </main>
    </div>
  );
}
