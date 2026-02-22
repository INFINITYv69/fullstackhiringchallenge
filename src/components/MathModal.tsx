/**
 * MathModal
 *
 * Pure UI component: reads from uiStore, dispatches commands to the editor.
 * Live KaTeX preview updates as the user types LaTeX.
 *
 * Insert path:  INSERT_MATH_COMMAND  (no nodeKey in uiStore)
 * Edit path:    UPDATE_MATH_COMMAND  (nodeKey present in uiStore)
 */

import React, { useState, useEffect, useRef } from 'react';
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext';
import katex from 'katex';
import { useUIStore } from '../store/uiStore';
import { useShallow } from 'zustand/react/shallow';
import { INSERT_MATH_COMMAND, UPDATE_MATH_COMMAND } from '../editor/plugins/MathPlugin';

export function MathModal() {
    const [editor] = useLexicalComposerContext();
    const { mathModalOpen, pendingMathNodeKey, pendingMathLatex, closeMathModal } =
        useUIStore(useShallow((s) => ({
            mathModalOpen: s.mathModalOpen,
            pendingMathNodeKey: s.pendingMathNodeKey,
            pendingMathLatex: s.pendingMathLatex,
            closeMathModal: s.closeMathModal,
        })));

    const [latex, setLatex] = useState('');
    const [isBlock, setIsBlock] = useState(false);
    const [previewHtml, setPreviewHtml] = useState('');
    const [previewError, setPreviewError] = useState('');
    const inputRef = useRef<HTMLTextAreaElement>(null);

    // Populate fields when modal opens
    useEffect(() => {
        if (mathModalOpen) {
            setLatex(pendingMathLatex || '');
            setIsBlock(false);
            inputRef.current?.focus();
        }
    }, [mathModalOpen, pendingMathLatex]);

    // Live KaTeX preview
    useEffect(() => {
        if (!latex.trim()) {
            setPreviewHtml('');
            setPreviewError('');
            return;
        }
        try {
            const html = katex.renderToString(latex, {
                displayMode: isBlock,
                throwOnError: true,
                output: 'html',
            });
            setPreviewHtml(html);
            setPreviewError('');
        } catch (err: unknown) {
            setPreviewHtml('');
            setPreviewError(err instanceof Error ? err.message : 'Parse error');
        }
    }, [latex, isBlock]);

    if (!mathModalOpen) return null;

    const isEditing = Boolean(pendingMathNodeKey);

    const handleSubmit = () => {
        if (!latex.trim()) return;

        if (isEditing && pendingMathNodeKey) {
            editor.dispatchCommand(UPDATE_MATH_COMMAND, {
                nodeKey: pendingMathNodeKey,
                latex,
            });
        } else {
            editor.dispatchCommand(INSERT_MATH_COMMAND, { latex, isBlock });
        }
        closeMathModal();
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) handleSubmit();
        if (e.key === 'Escape') closeMathModal();
    };

    return (
        <div className="modal-overlay" onClick={closeMathModal}>
            <div className="modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
                <div className="modal__header">
                    <h2 className="modal__title">{isEditing ? 'Edit Formula' : 'Insert Formula'}</h2>
                    <button className="modal__close" onClick={closeMathModal} aria-label="Close">✕</button>
                </div>

                <div className="modal__body">
                    <label className="modal__label">
                        LaTeX expression
                        <textarea
                            ref={inputRef}
                            className="modal__input"
                            value={latex}
                            onChange={(e) => setLatex(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder="\frac{a}{b} or E = mc^2"
                            rows={3}
                            spellCheck={false}
                        />
                    </label>

                    <label className="modal__checkbox-label">
                        <input
                            type="checkbox"
                            checked={isBlock}
                            onChange={(e) => setIsBlock(e.target.checked)}
                            disabled={isEditing}
                        />
                        Display (block) math
                    </label>

                    <div className="modal__preview-label">Preview</div>
                    <div className="modal__preview">
                        {previewError ? (
                            <span className="modal__preview-error">{previewError}</span>
                        ) : previewHtml ? (
                            <span dangerouslySetInnerHTML={{ __html: previewHtml }} />
                        ) : (
                            <span className="modal__preview-placeholder">Type LaTeX to preview…</span>
                        )}
                    </div>
                </div>

                <div className="modal__footer">
                    <button className="btn btn--secondary" onClick={closeMathModal}>Cancel</button>
                    <button
                        className="btn btn--primary"
                        onClick={handleSubmit}
                        disabled={!latex.trim() || Boolean(previewError)}
                    >
                        {isEditing ? 'Update' : 'Insert'} <kbd>Ctrl+↵</kbd>
                    </button>
                </div>
            </div>
        </div>
    );
}
