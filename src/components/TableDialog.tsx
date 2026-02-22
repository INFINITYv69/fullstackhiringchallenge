/**
 * TableDialog
 *
 * Collects row/column counts from the user, then calls useInsertTable().
 * All table insertion logic stays in the TablePlugin hook — this is purely UI.
 */

import { useState, useEffect } from 'react';
import { useUIStore } from '../store/uiStore';
import { useShallow } from 'zustand/react/shallow';
import { useInsertTable } from '../editor/plugins/TablePlugin';

export function TableDialog() {
    const { tableDialogOpen, closeTableDialog } = useUIStore(useShallow((s) => ({
        tableDialogOpen: s.tableDialogOpen,
        closeTableDialog: s.closeTableDialog,
    })));
    const insertTable = useInsertTable();

    const [rows, setRows] = useState(3);
    const [cols, setCols] = useState(3);
    const [includeHeaders, setIncludeHeaders] = useState(true);

    useEffect(() => {
        if (tableDialogOpen) {
            setRows(3);
            setCols(3);
            setIncludeHeaders(true);
        }
    }, [tableDialogOpen]);

    if (!tableDialogOpen) return null;

    const handleInsert = () => {
        insertTable({ rows, columns: cols, includeHeaders });
        closeTableDialog();
    };

    return (
        <div className="modal-overlay" onClick={closeTableDialog}>
            <div className="modal modal--sm" onClick={(e) => e.stopPropagation()} role="dialog">
                <div className="modal__header">
                    <h2 className="modal__title">Insert Table</h2>
                    <button className="modal__close" onClick={closeTableDialog}>✕</button>
                </div>

                <div className="modal__body">
                    <div className="table-dialog__grid">
                        <label className="modal__label">
                            Rows
                            <input
                                className="modal__number-input"
                                type="number"
                                min={1}
                                max={20}
                                value={rows}
                                onChange={(e) => setRows(Math.max(1, Number(e.target.value)))}
                            />
                        </label>
                        <label className="modal__label">
                            Columns
                            <input
                                className="modal__number-input"
                                type="number"
                                min={1}
                                max={10}
                                value={cols}
                                onChange={(e) => setCols(Math.max(1, Number(e.target.value)))}
                            />
                        </label>
                    </div>

                    <label className="modal__checkbox-label">
                        <input
                            type="checkbox"
                            checked={includeHeaders}
                            onChange={(e) => setIncludeHeaders(e.target.checked)}
                        />
                        Include header row
                    </label>

                    <div className="table-dialog__preview">
                        {Array.from({ length: Math.min(rows, 4) }).map((_, r) => (
                            <div key={r} className="table-dialog__preview-row">
                                {Array.from({ length: Math.min(cols, 5) }).map((_, c) => (
                                    <div
                                        key={c}
                                        className={`table-dialog__preview-cell ${r === 0 && includeHeaders ? 'table-dialog__preview-cell--header' : ''}`}
                                    />
                                ))}
                            </div>
                        ))}
                        {rows > 4 && <div className="table-dialog__preview-more">+{rows - 4} more rows</div>}
                    </div>
                </div>

                <div className="modal__footer">
                    <button className="btn btn--secondary" onClick={closeTableDialog}>Cancel</button>
                    <button className="btn btn--primary" onClick={handleInsert}>
                        Insert Table
                    </button>
                </div>
            </div>
        </div>
    );
}
