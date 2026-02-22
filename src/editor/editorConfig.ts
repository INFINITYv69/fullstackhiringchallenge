/**
 * Editor configuration — theme and node registry.
 *
 * Centralizing the theme here means visual changes require only one file edit.
 * The nodes array is the authoritative list; editing it is the only way to add
 * support for new structured node types across the whole editor.
 */

import type { InitialConfigType } from '@lexical/react/LexicalComposer';
import { HeadingNode, QuoteNode } from '@lexical/rich-text';
import { ListNode, ListItemNode } from '@lexical/list';
import { TableNode, TableCellNode, TableRowNode } from '@lexical/table';
import { CodeNode, CodeHighlightNode } from '@lexical/code';
import { AutoLinkNode, LinkNode } from '@lexical/link';
import { MathNode } from './nodes/MathNode';

/**
 * Lexical theme — maps Lexical internal class names to CSS classes.
 * Keep this aligned with editor.css.
 */
export const editorTheme = {
    root: 'editor-root',
    paragraph: 'editor-paragraph',
    heading: {
        h1: 'editor-heading-h1',
        h2: 'editor-heading-h2',
        h3: 'editor-heading-h3',
    },
    quote: 'editor-quote',
    list: {
        ul: 'editor-list-ul',
        ol: 'editor-list-ol',
        listitem: 'editor-listitem',
        nested: {
            listitem: 'editor-nested-listitem',
        },
    },
    table: 'editor-table',
    tableRow: 'editor-table-row',
    tableCell: 'editor-table-cell',
    tableCellHeader: 'editor-table-cell-header',
    code: 'editor-code',
    codeHighlight: {
        atrule: 'editor-tokenAttr',
        attr: 'editor-tokenAttr',
        boolean: 'editor-tokenProperty',
        builtin: 'editor-tokenSelector',
        cdata: 'editor-tokenComment',
        char: 'editor-tokenSelector',
        class: 'editor-tokenFunction',
        'class-name': 'editor-tokenFunction',
        comment: 'editor-tokenComment',
        constant: 'editor-tokenProperty',
        deleted: 'editor-tokenProperty',
        doctype: 'editor-tokenComment',
        entity: 'editor-tokenOperator',
        function: 'editor-tokenFunction',
        important: 'editor-tokenVariable',
        inserted: 'editor-tokenSelector',
        keyword: 'editor-tokenAttr',
        namespace: 'editor-tokenVariable',
        number: 'editor-tokenProperty',
        operator: 'editor-tokenOperator',
        prolog: 'editor-tokenComment',
        property: 'editor-tokenProperty',
        punctuation: 'editor-tokenPunctuation',
        regex: 'editor-tokenVariable',
        selector: 'editor-tokenSelector',
        string: 'editor-tokenSelector',
        symbol: 'editor-tokenProperty',
        tag: 'editor-tokenProperty',
        url: 'editor-tokenOperator',
        variable: 'editor-tokenVariable',
    },
    text: {
        bold: 'editor-text-bold',
        italic: 'editor-text-italic',
        underline: 'editor-text-underline',
        strikethrough: 'editor-text-strikethrough',
        code: 'editor-text-code',
        underlineStrikethrough: 'editor-text-underline-strikethrough',
    },
    link: 'editor-link',
};

/**
 * Complete Lexical initial config — imported by Editor.tsx.
 * namespace must be unique on the page if multiple editors exist.
 */
export const editorConfig: Omit<InitialConfigType, 'namespace'> & { namespace: string } = {
    namespace: 'LexicalDocumentEditor',
    theme: editorTheme,
    onError: (error: Error) => {
        // In production this would be sent to an error-reporting service
        console.error('[LexicalEditor] Internal error:', error);
    },
    nodes: [
        HeadingNode,
        QuoteNode,
        ListNode,
        ListItemNode,
        TableNode,
        TableCellNode,
        TableRowNode,
        CodeNode,
        CodeHighlightNode,
        AutoLinkNode,
        LinkNode,
        MathNode,
    ],
};
