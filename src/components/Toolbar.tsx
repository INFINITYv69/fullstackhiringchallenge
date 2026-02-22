/**
 * Toolbar
 *
 * Pure UI component — reads exclusively from uiStore and dispatches Lexical
 * commands via useLexicalComposerContext(). No business logic lives here.
 *
 * Groups:
 *   1. Block type selector
 *   2. Text format buttons (bold, italic, underline, strikethrough, inline-code)
 *   3. Insert actions (table, inline math, block math)
 *   4. Document actions (clear storage)
 *   5. Save status indicator
 */

import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext';
import {
    FORMAT_TEXT_COMMAND,
    $getSelection,
    $isRangeSelection,
    $createParagraphNode,
    type TextFormatType,
} from 'lexical';
import {
    $createHeadingNode,
    $createQuoteNode,
} from '@lexical/rich-text';
import type { HeadingTagType } from '@lexical/rich-text';
import { $setBlocksType } from '@lexical/selection';
import {
    INSERT_ORDERED_LIST_COMMAND,
    INSERT_UNORDERED_LIST_COMMAND,
} from '@lexical/list';
import { useUIStore, type BlockType } from '../store/uiStore';
import { useEditorStore, selectSaveStatus } from '../store/editorStore';
import { useShallow } from 'zustand/react/shallow';
import { persistenceService } from '../services/persistence';

// ── Icon components (SVG-based, no external icon lib required) ───────────────

const Icon = ({ d, title }: { d: string; title: string }) => (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
        <title>{title}</title>
        <path d={d} />
    </svg>
);

const Icons = {
    bold: 'M15.6 10.79c.97-.67 1.65-1.77 1.65-2.79 0-2.26-1.75-4-4-4H7v14h7.04c2.09 0 3.71-1.7 3.71-3.79 0-1.52-.86-2.82-2.15-3.42zM10 6.5h3c.83 0 1.5.67 1.5 1.5s-.67 1.5-1.5 1.5h-3v-3zm3.5 9H10v-3h3.5c.83 0 1.5.67 1.5 1.5s-.67 1.5-1.5 1.5z',
    italic: 'M10 4v3h2.21l-3.42 8H6v3h8v-3h-2.21l3.42-8H18V4z',
    underline: 'M12 17c3.31 0 6-2.69 6-6V3h-2.5v8c0 1.93-1.57 3.5-3.5 3.5S8.5 12.93 8.5 11V3H6v8c0 3.31 2.69 6 6 6zm-7 2v2h14v-2H5z',
    strikethrough: 'M10 19h4v-3h-4v3zM5 4v3h5v3h4V7h5V4H5zM3 14h18v-2H3v2z',
    code: 'M9.4 16.6L4.8 12l4.6-4.6L8 6l-6 6 6 6 1.4-1.4zm5.2 0l4.6-4.6-4.6-4.6L16 6l6 6-6 6-1.4-1.4z',
    table: 'M20 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h15c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 2v3H5V5h15zm-8 5h8v3h-8v-3zm0 5h8v4h-8v-4zM5 19v-4h5v4H5zm0-5v-3h5v3H5z',
    sigma: 'M18 4H6l-4 8 4 8h12l4-8-4-8zm-5.52 9.89L11 16.73l-1.48-2.84L8.05 16H6.35L9 11.5 6 6h1.84l1.66 3.11L11 6.27l1.48 2.84L13.95 6H15.65l-2.6 4.46 2.43 3.43z',
    trash: 'M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z',
};

// ── Save status badge ─────────────────────────────────────────────────────────

function SaveStatusBadge() {
    const status = useEditorStore(selectSaveStatus);
    const map: Record<string, { label: string; cls: string }> = {
        idle: { label: '', cls: '' },
        saving: { label: '● Saving…', cls: 'status-badge--saving' },
        saved: { label: '✓ Saved', cls: 'status-badge--saved' },
        error: { label: '✕ Error', cls: 'status-badge--error' },
    };
    const { label, cls } = map[status] ?? map.idle;
    if (!label) return null;
    return <span className={`status-badge ${cls}`}>{label}</span>;
}

// ── Block type helpers ────────────────────────────────────────────────────────

function useSetBlockType(editor: ReturnType<typeof useLexicalComposerContext>[0]) {
    return (type: BlockType) => {
        if (type === 'bullet') {
            editor.dispatchCommand(INSERT_UNORDERED_LIST_COMMAND, undefined);
            return;
        }
        if (type === 'number') {
            editor.dispatchCommand(INSERT_ORDERED_LIST_COMMAND, undefined);
            return;
        }

        editor.update(() => {
            const selection = $getSelection();
            if (!$isRangeSelection(selection)) return;

            if (type === 'paragraph') {
                $setBlocksType(selection, () => $createParagraphNode());
            } else if (type === 'h1' || type === 'h2' || type === 'h3') {
                $setBlocksType(selection, () => $createHeadingNode(type as HeadingTagType));
            } else if (type === 'quote') {
                $setBlocksType(selection, () => $createQuoteNode());
            }
        });
    };
}

// ── Main Toolbar ──────────────────────────────────────────────────────────────

export function Toolbar() {
    const [editor] = useLexicalComposerContext();
    const {
        isBold, isItalic, isUnderline, isStrikethrough, isCode,
        blockType,
        openMathModal, openTableDialog,
    } = useUIStore(useShallow((s) => ({
        isBold: s.isBold, isItalic: s.isItalic,
        isUnderline: s.isUnderline, isStrikethrough: s.isStrikethrough,
        isCode: s.isCode, blockType: s.blockType,
        openMathModal: s.openMathModal, openTableDialog: s.openTableDialog,
    })));

    const setBlockType = useSetBlockType(editor);

    const fmt = (format: TextFormatType) =>
        editor.dispatchCommand(FORMAT_TEXT_COMMAND, format);

    const handleClear = async () => {
        if (confirm('Clear saved content from localStorage?')) {
            await persistenceService.clearDocument();
            window.location.reload();
        }
    };

    return (
        <div className="toolbar" role="toolbar" aria-label="Editor toolbar">
            {/* Block type */}
            <select
                className="toolbar__select"
                value={blockType}
                onChange={(e) => setBlockType(e.target.value as BlockType)}
                aria-label="Block type"
            >
                <option value="paragraph">Paragraph</option>
                <option value="h1">Heading 1</option>
                <option value="h2">Heading 2</option>
                <option value="h3">Heading 3</option>
                <option value="quote">Quote</option>
                <option value="bullet">Bullet List</option>
                <option value="number">Numbered List</option>
            </select>

            <span className="toolbar__divider" />

            {/* Text formats */}
            <button
                className={`toolbar__btn ${isBold ? 'toolbar__btn--active' : ''}`}
                onClick={() => fmt('bold')} title="Bold (Ctrl+B)" aria-pressed={isBold}
            ><Icon d={Icons.bold} title="Bold" /></button>

            <button
                className={`toolbar__btn ${isItalic ? 'toolbar__btn--active' : ''}`}
                onClick={() => fmt('italic')} title="Italic (Ctrl+I)" aria-pressed={isItalic}
            ><Icon d={Icons.italic} title="Italic" /></button>

            <button
                className={`toolbar__btn ${isUnderline ? 'toolbar__btn--active' : ''}`}
                onClick={() => fmt('underline')} title="Underline (Ctrl+U)" aria-pressed={isUnderline}
            ><Icon d={Icons.underline} title="Underline" /></button>

            <button
                className={`toolbar__btn ${isStrikethrough ? 'toolbar__btn--active' : ''}`}
                onClick={() => fmt('strikethrough')} title="Strikethrough" aria-pressed={isStrikethrough}
            ><Icon d={Icons.strikethrough} title="Strikethrough" /></button>

            <button
                className={`toolbar__btn ${isCode ? 'toolbar__btn--active' : ''}`}
                onClick={() => fmt('code')} title="Inline Code" aria-pressed={isCode}
            ><Icon d={Icons.code} title="Code" /></button>

            <span className="toolbar__divider" />

            {/* Insert */}
            <button className="toolbar__btn" onClick={openTableDialog} title="Insert Table">
                <Icon d={Icons.table} title="Table" />
                <span className="toolbar__btn-label">Table</span>
            </button>

            <button className="toolbar__btn" onClick={() => openMathModal()} title="Insert Math (inline)">
                <Icon d={Icons.sigma} title="Math" />
                <span className="toolbar__btn-label">Math</span>
            </button>

            <span className="toolbar__divider" />

            {/* Document actions */}
            <button className="toolbar__btn toolbar__btn--danger" onClick={handleClear} title="Clear saved content">
                <Icon d={Icons.trash} title="Clear" />
            </button>

            <SaveStatusBadge />
        </div>
    );
}
