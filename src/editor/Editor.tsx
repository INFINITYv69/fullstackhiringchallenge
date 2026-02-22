/**
 * Editor — LexicalComposer root.
 *
 * Responsibilities:
 *   - Configure the Lexical instance (nodes, theme, error handler)
 *   - Mount all plugins in the correct order
 *   - Render the editable content area
 *   - Compose dialogs that must live inside the composer context
 *
 * No business logic here — it's an assembly file.
 */


import { LexicalComposer } from '@lexical/react/LexicalComposer';
import { RichTextPlugin } from '@lexical/react/LexicalRichTextPlugin';
import { ContentEditable } from '@lexical/react/LexicalContentEditable';
import { HistoryPlugin } from '@lexical/react/LexicalHistoryPlugin';
import { AutoFocusPlugin } from '@lexical/react/LexicalAutoFocusPlugin';
import { ListPlugin } from '@lexical/react/LexicalListPlugin';
import { TablePlugin as LexicalTablePlugin } from '@lexical/react/LexicalTablePlugin';
import { LexicalErrorBoundary } from '@lexical/react/LexicalErrorBoundary';
import { TabIndentationPlugin } from '@lexical/react/LexicalTabIndentationPlugin';

import { editorConfig } from './editorConfig';
import { ToolbarPlugin } from './plugins/ToolbarPlugin';
import { MathPlugin } from './plugins/MathPlugin';
import { TablePlugin } from './plugins/TablePlugin';
import { PersistencePlugin } from './plugins/PersistencePlugin';
import { Toolbar } from '../components/Toolbar';
import { MathModal } from '../components/MathModal';
import { TableDialog } from '../components/TableDialog';

import './Editor.css';

export function Editor() {
    return (
        <LexicalComposer initialConfig={editorConfig}>
            <div className="editor-shell">
                {/*
          The Toolbar and plugins must be inside LexicalComposer to access
          the editor context via useLexicalComposerContext().
        */}
                <Toolbar />

                <div className="editor-container">
                    <RichTextPlugin
                        contentEditable={
                            <ContentEditable
                                className="editor-content"
                                aria-label="Document editor"
                                aria-multiline="true"
                                role="textbox"
                            />
                        }
                        placeholder={
                            <div className="editor-placeholder">
                                Start writing your document…
                            </div>
                        }
                        ErrorBoundary={LexicalErrorBoundary}
                    />

                    {/* Core Lexical plugins */}
                    <HistoryPlugin />
                    <AutoFocusPlugin />
                    <ListPlugin />
                    <LexicalTablePlugin />
                    <TabIndentationPlugin />

                    {/* Custom plugins — pure logic, no rendered output */}
                    <ToolbarPlugin />
                    <MathPlugin />
                    <TablePlugin />
                    <PersistencePlugin />

                    {/* Modals must be inside the composer context to dispatch commands */}
                    <MathModal />
                    <TableDialog />
                </div>
            </div>
        </LexicalComposer>
    );
}
