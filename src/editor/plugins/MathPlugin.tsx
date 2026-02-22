/**
 * MathPlugin
 *
 * Registers custom editor commands for math node operations:
 *   - INSERT_MATH_COMMAND: inserts a new MathNode at the current selection
 *   - UPDATE_MATH_COMMAND: mutates an existing MathNode's latex string
 *
 * Keeping command registration in this plugin isolates math business logic
 * from both the toolbar and the node. New math operations == new commands here.
 */

import { useEffect } from 'react';
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext';
import {
    $getSelection,
    $isRangeSelection,
    $createParagraphNode,
    $getNodeByKey,
    COMMAND_PRIORITY_EDITOR,
    createCommand,
    type LexicalCommand,
} from 'lexical';
import { $createMathNode, $isMathNode, MathNode } from '../nodes/MathNode';

// ── Command type definitions ─────────────────────────────────────────────────

export interface InsertMathPayload {
    latex: string;
    isBlock: boolean;
}

export interface UpdateMathPayload {
    nodeKey: string;
    latex: string;
}

export const INSERT_MATH_COMMAND: LexicalCommand<InsertMathPayload> =
    createCommand('INSERT_MATH_COMMAND');

export const UPDATE_MATH_COMMAND: LexicalCommand<UpdateMathPayload> =
    createCommand('UPDATE_MATH_COMMAND');

// ── Plugin ───────────────────────────────────────────────────────────────────

export function MathPlugin(): null {
    const [editor] = useLexicalComposerContext();

    useEffect(() => {
        if (!editor.hasNodes([MathNode])) {
            throw new Error('MathPlugin: MathNode not registered in editor config');
        }

        const unsubscribeInsert = editor.registerCommand<InsertMathPayload>(
            INSERT_MATH_COMMAND,
            ({ latex, isBlock }) => {
                editor.update(() => {
                    const selection = $getSelection();
                    if (!$isRangeSelection(selection)) return;

                    const mathNode = $createMathNode(latex, isBlock);

                    if (isBlock) {
                        // For block math, insert as its own paragraph-wrapped node
                        const paragraph = $createParagraphNode();
                        paragraph.append(mathNode);
                        selection.insertNodes([paragraph]);
                    } else {
                        selection.insertNodes([mathNode]);
                    }
                });
                return true;
            },
            COMMAND_PRIORITY_EDITOR,
        );

        const unsubscribeUpdate = editor.registerCommand<UpdateMathPayload>(
            UPDATE_MATH_COMMAND,
            ({ nodeKey, latex }) => {
                editor.update(() => {
                    const node = $getNodeByKey(nodeKey);
                    if ($isMathNode(node)) {
                        node.setLatex(latex);
                    }
                });
                return true;
            },
            COMMAND_PRIORITY_EDITOR,
        );

        return () => {
            unsubscribeInsert();
            unsubscribeUpdate();
        };
    }, [editor]);

    return null;
}
