/**
 * Editor Store (Zustand)
 *
 * Owns the serialized document state and persistence metadata.
 * Does NOT hold Lexical EditorState directly — that lives inside the
 * LexicalComposer. We only store the JSON string that represents it.
 */

import { create } from 'zustand';

type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

interface EditorState {
    serializedContent: string | null;
    saveStatus: SaveStatus;
    lastSavedAt: Date | null;

    setContent: (json: string) => void;
    setSaveStatus: (status: SaveStatus) => void;
    setLastSavedAt: (date: Date) => void;
}

export const useEditorStore = create<EditorState>((set) => ({
    serializedContent: null,
    saveStatus: 'idle',
    lastSavedAt: null,

    setContent: (json) => set({ serializedContent: json }),
    setSaveStatus: (status) => set({ saveStatus: status }),
    setLastSavedAt: (date) => set({ lastSavedAt: date }),
}));

// Selectors — avoid subscribing to the entire store in consumers
export const selectSaveStatus = (s: EditorState) => s.saveStatus;
export const selectLastSavedAt = (s: EditorState) => s.lastSavedAt;
