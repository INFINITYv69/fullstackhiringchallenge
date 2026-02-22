/**
 * UI Store (Zustand)
 *
 * Owns ephemeral UI state derived from Lexical selection.
 * ToolbarPlugin writes here after reading Lexical selection.
 * Toolbar.tsx reads here to render active states.
 *
 * This indirection keeps Lexical internals out of React component trees.
 */

import { create } from 'zustand';

export type BlockType =
    | 'paragraph'
    | 'h1'
    | 'h2'
    | 'h3'
    | 'quote'
    | 'bullet'
    | 'number'
    | 'code';

interface UIState {
    // Text format flags
    isBold: boolean;
    isItalic: boolean;
    isUnderline: boolean;
    isStrikethrough: boolean;
    isCode: boolean;

    // Current block/node type
    blockType: BlockType;

    // Dialog visibility
    mathModalOpen: boolean;
    tableDialogOpen: boolean;

    // When editing an existing MathNode, hold its key so MathPlugin can target it
    pendingMathNodeKey: string | null;
    pendingMathLatex: string;

    // Actions
    setFormats: (formats: Partial<Pick<UIState, 'isBold' | 'isItalic' | 'isUnderline' | 'isStrikethrough' | 'isCode'>>) => void;
    setBlockType: (type: BlockType) => void;
    openMathModal: (nodeKey?: string, latex?: string) => void;
    closeMathModal: () => void;
    openTableDialog: () => void;
    closeTableDialog: () => void;
}

export const useUIStore = create<UIState>((set) => ({
    isBold: false,
    isItalic: false,
    isUnderline: false,
    isStrikethrough: false,
    isCode: false,
    blockType: 'paragraph',
    mathModalOpen: false,
    tableDialogOpen: false,
    pendingMathNodeKey: null,
    pendingMathLatex: '',

    setFormats: (formats) => set(formats),
    setBlockType: (type) => set({ blockType: type }),
    openMathModal: (nodeKey, latex) =>
        set({
            mathModalOpen: true,
            pendingMathNodeKey: nodeKey ?? null,
            pendingMathLatex: latex ?? '',
        }),
    closeMathModal: () =>
        set({ mathModalOpen: false, pendingMathNodeKey: null, pendingMathLatex: '' }),
    openTableDialog: () => set({ tableDialogOpen: true }),
    closeTableDialog: () => set({ tableDialogOpen: false }),
}));

// Selectors
export const selectFormatState = (s: UIState) => ({
    isBold: s.isBold,
    isItalic: s.isItalic,
    isUnderline: s.isUnderline,
    isStrikethrough: s.isStrikethrough,
    isCode: s.isCode,
});
