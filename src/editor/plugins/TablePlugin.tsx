/**
 * TablePlugin
 *
 * Thin wrapper around @lexical/table's built-in INSERT_TABLE_COMMAND.
 * Provides a typed, named API so callers don't need to know the underlying
 * command structure. This is the only place table-insertion logic lives.
 */

import { useEffect } from 'react';
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext';
import { TableNode, TableCellNode, TableRowNode } from '@lexical/table';
import { INSERT_TABLE_COMMAND } from '@lexical/table';


export interface InsertTableOptions {
    rows: number;
    columns: number;
    includeHeaders?: boolean;
}

/**
 * Hook returning a stable insertTable function.
 * Consumers call this instead of reaching for INSERT_TABLE_COMMAND directly.
 */
export function useInsertTable() {
    const [editor] = useLexicalComposerContext();

    return (options: InsertTableOptions) => {
        editor.dispatchCommand(INSERT_TABLE_COMMAND, {
            rows: String(options.rows),
            columns: String(options.columns),
            includeHeaders: options.includeHeaders ?? true,
        });
    };
}

/** Plugin component — validates node registration at startup. */
export function TablePlugin(): null {
    const [editor] = useLexicalComposerContext();

    useEffect(() => {
        if (!editor.hasNodes([TableNode, TableCellNode, TableRowNode])) {
            throw new Error('TablePlugin: Table nodes not registered in editor config');
        }
    }, [editor]);

    return null;
}
