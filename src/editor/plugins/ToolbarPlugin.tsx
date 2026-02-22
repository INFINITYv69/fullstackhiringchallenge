/**
 * ToolbarPlugin
 *
 * Pure logic plugin — zero rendered JSX.
 * Subscribes to Lexical selection changes and syncs derived format/block
 * state into uiStore. By keeping this in a plugin (inside LexicalComposer)
 * we have access to the editor instance without prop-drilling.
 *
 * Toolbar.tsx reads uiStore and dispatches commands; this plugin never
 * touches the DOM or renders UI elements.
 */

import { useEffect, useCallback } from 'react';
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext';
import {
    $getSelection,
    $isRangeSelection,
    COMMAND_PRIORITY_CRITICAL,
    SELECTION_CHANGE_COMMAND,
} from 'lexical';
import { $isHeadingNode } from '@lexical/rich-text';
import { $isListNode, ListNode } from '@lexical/list';
import { $getNearestNodeOfType } from '@lexical/utils';
import { useUIStore, type BlockType } from '../../store/uiStore';

export function ToolbarPlugin(): null {
    const [editor] = useLexicalComposerContext();
    const setFormats = useUIStore((s) => s.setFormats);
    const setBlockType = useUIStore((s) => s.setBlockType);

    const syncToolbarState = useCallback(() => {
        const selection = $getSelection();
        if (!$isRangeSelection(selection)) return;

        // Sync text format flags
        setFormats({
            isBold: selection.hasFormat('bold'),
            isItalic: selection.hasFormat('italic'),
            isUnderline: selection.hasFormat('underline'),
            isStrikethrough: selection.hasFormat('strikethrough'),
            isCode: selection.hasFormat('code'),
        });

        // Sync block type from anchor node
        const anchorNode = selection.anchor.getNode();
        const element =
            anchorNode.getKey() === 'root'
                ? anchorNode
                : anchorNode.getTopLevelElementOrThrow();

        if ($isHeadingNode(element)) {
            setBlockType(element.getTag() as BlockType);
        } else if ($isListNode(element)) {
            const parentList = $getNearestNodeOfType<ListNode>(anchorNode, ListNode);
            const listType = parentList?.getListType() ?? element.getListType();
            setBlockType(listType === 'bullet' ? 'bullet' : 'number');
        } else {
            const type = element.getType();
            setBlockType((type as BlockType) ?? 'paragraph');
        }
    }, [setFormats, setBlockType]);

    useEffect(() => {
        return editor.registerCommand(
            SELECTION_CHANGE_COMMAND,
            () => {
                syncToolbarState();
                return false; // allow other listeners to handle
            },
            COMMAND_PRIORITY_CRITICAL,
        );
    }, [editor, syncToolbarState]);

    // Also sync on editor updates (handles programmatic changes)
    useEffect(() => {
        return editor.registerUpdateListener(({ editorState }) => {
            editorState.read(() => syncToolbarState());
        });
    }, [editor, syncToolbarState]);

    return null;
}
