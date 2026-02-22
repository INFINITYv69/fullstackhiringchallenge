/**
 * PersistencePlugin
 *
 * Auto-saves editor content to localStorage (via persistenceService) with
 * 500ms debounce. On mount, restores the last saved state.
 *
 * The debounce prevents hammering storage on every keystroke while still
 * keeping saves frequent enough to not lose work.
 *
 * Uses editorStore to expose saveStatus so the Toolbar can show it.
 */

import { useEffect, useRef } from 'react';
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext';
import { persistenceService } from '../../services/persistence';
import { useEditorStore } from '../../store/editorStore';

const DEBOUNCE_MS = 500;

export function PersistencePlugin(): null {
    const [editor] = useLexicalComposerContext();
    const setContent = useEditorStore((s) => s.setContent);
    const setSaveStatus = useEditorStore((s) => s.setSaveStatus);
    const setLastSavedAt = useEditorStore((s) => s.setLastSavedAt);
    const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
    const isRestoringRef = useRef(false);

    // ── Restore on mount ─────────────────────────────────────────────────────
    useEffect(() => {
        let cancelled = false;

        persistenceService.loadDocument().then((json) => {
            if (cancelled || !json) return;

            try {
                isRestoringRef.current = true;
                const restoredState = editor.parseEditorState(json);
                editor.setEditorState(restoredState);
                setContent(json);
            } catch (err) {
                console.warn('[PersistencePlugin] Failed to restore state:', err);
            } finally {
                isRestoringRef.current = false;
            }
        });

        return () => {
            cancelled = true;
        };
    }, [editor, setContent]);

    // ── Auto-save on change ──────────────────────────────────────────────────
    useEffect(() => {
        return editor.registerUpdateListener(({ editorState, dirtyLeaves }) => {
            // Skip listener-only updates with no dirty nodes
            if (dirtyLeaves.size === 0 && !isRestoringRef.current) return;
            // Don't save while we are restoring (would overwrite with partial state)
            if (isRestoringRef.current) return;

            if (debounceTimer.current) clearTimeout(debounceTimer.current);

            debounceTimer.current = setTimeout(async () => {
                const json = JSON.stringify(editorState.toJSON());
                setSaveStatus('saving');
                setContent(json);
                try {
                    await persistenceService.saveDocument(json);
                    setSaveStatus('saved');
                    setLastSavedAt(new Date());
                } catch {
                    setSaveStatus('error');
                }
            }, DEBOUNCE_MS);
        });
    }, [editor, setContent, setSaveStatus, setLastSavedAt]);

    return null;
}
