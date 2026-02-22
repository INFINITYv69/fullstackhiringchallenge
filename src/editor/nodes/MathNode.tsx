/**
 * MathNode — Custom DecoratorNode for LaTeX math expressions.
 *
 * Architecture decisions:
 * - Extends DecoratorNode (not TextNode) because math has its own renderer
 *   and should not participate in text selection/mutation.
 * - Data model: { latex: string, isBlock: boolean }
 * - Rendering is fully delegated to KaTeX; the node itself is opaque text.
 * - Serialization via exportJSON/importJSON ensures round-trip fidelity.
 * - Clicking the rendered formula fires openMathModal() so the MathModal
 *   can dispatch UPDATE_MATH_COMMAND when editing an existing node.
 */

import type { SerializedLexicalNode, LexicalNode, NodeKey, Spread } from 'lexical';
import { DecoratorNode } from 'lexical';
import { Suspense } from 'react';
import type { JSX } from 'react';
import katex from 'katex';
import { useUIStore } from '../../store/uiStore';

// ── Serialized shape ────────────────────────────────────────────────────────

export type SerializedMathNode = Spread<
    {
        latex: string;
        isBlock: boolean;
    },
    SerializedLexicalNode
>;

// ── Decorator component ──────────────────────────────────────────────────────

interface MathDecoratorProps {
    latex: string;
    isBlock: boolean;
    nodeKey: NodeKey;
}

function MathDecorator({ latex, isBlock, nodeKey }: MathDecoratorProps) {
    const openMathModal = useUIStore((s) => s.openMathModal);

    let rendered = '';
    let hasError = false;

    try {
        rendered = katex.renderToString(latex, {
            displayMode: isBlock,
            throwOnError: true,
            output: 'html',
        });
    } catch {
        hasError = true;
    }

    const className = [
        'math-node',
        isBlock ? 'math-node--block' : 'math-node--inline',
        hasError ? 'math-node--error' : '',
    ].join(' ').trim();

    if (isBlock) {
        return (
            <div
                className={className}
                title="Click to edit formula"
                onClick={() => openMathModal(nodeKey, latex)}
                // eslint-disable-next-line react/no-danger
                dangerouslySetInnerHTML={hasError ? undefined : { __html: rendered }}
            >
                {hasError ? <span className="math-node__error-text">{latex}</span> : null}
            </div>
        );
    }

    return (
        <span
            className={className}
            title="Click to edit formula"
            onClick={() => openMathModal(nodeKey, latex)}
            // eslint-disable-next-line react/no-danger
            dangerouslySetInnerHTML={hasError ? undefined : { __html: rendered }}
        >
            {hasError ? <span className="math-node__error-text">{latex}</span> : null}
        </span>
    );
}

// ── Node class ───────────────────────────────────────────────────────────────

export class MathNode extends DecoratorNode<JSX.Element> {
    __latex: string;
    __isBlock: boolean;

    static getType(): string {
        return 'math';
    }

    static clone(node: MathNode): MathNode {
        return new MathNode(node.__latex, node.__isBlock, node.__key);
    }

    constructor(latex: string, isBlock = false, key?: NodeKey) {
        super(key);
        this.__latex = latex;
        this.__isBlock = isBlock;
    }

    // ── Serialization ──────────────────────────────────────────────────────────

    exportJSON(): SerializedMathNode {
        return {
            ...super.exportJSON(),
            type: 'math',
            version: 1,
            latex: this.__latex,
            isBlock: this.__isBlock,
        };
    }

    static importJSON(json: SerializedMathNode): MathNode {
        const node = new MathNode(json.latex, json.isBlock);
        return node;
    }

    // ── DOM representation (container for the React decorator) ─────────────────

    createDOM(): HTMLElement {
        const el = document.createElement(this.__isBlock ? 'div' : 'span');
        el.className = 'math-node-container';
        return el;
    }

    updateDOM(): false {
        // Decorator handles its own updates via React reconciliation
        return false;
    }

    // ── Getters / setters ──────────────────────────────────────────────────────

    getLatex(): string {
        return this.getLatest().__latex;
    }

    setLatex(latex: string): void {
        const writable = this.getWritable();
        writable.__latex = latex;
    }

    isInline(): boolean {
        return !this.__isBlock;
    }

    // ── Decorator ─────────────────────────────────────────────────────────────

    decorate(): JSX.Element {
        return (
            <Suspense fallback={null}>
                <MathDecorator
                    latex={this.__latex}
                    isBlock={this.__isBlock}
                    nodeKey={this.__key}
                />
            </Suspense>
        );
    }
}

// ── Type guard ────────────────────────────────────────────────────────────────

export function $isMathNode(node: LexicalNode | null | undefined): node is MathNode {
    return node instanceof MathNode;
}

// ── Factory ───────────────────────────────────────────────────────────────────

export function $createMathNode(latex: string, isBlock = false): MathNode {
    return new MathNode(latex, isBlock);
}
