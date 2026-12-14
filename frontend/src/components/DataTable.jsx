
import React from "react";
import { Pencil, Trash2, Eye } from "lucide-react";

const DataTable = ({
    columns = [],
    data = [],
    onView,
    onEdit,
    onDelete,
    loading = false
}) => {
    if (loading) {
        return <div className="table-message">Loading records...</div>;
    }

    return (
        <div className="table-container">
            <table className="data-table">
                <thead>
                    <tr>
                        {columns.map((column) => (
                            <th key={column.key}>{column.label}</th>
                        ))}

                        {(onView || onEdit || onDelete) && (
                            <th>Actions</th>
                        )}
                    </tr>
                </thead>

                <tbody>
                    {data.length === 0 ? (
                        <tr>
                            <td
                                colSpan={
                                    columns.length +
                                    (onView || onEdit || onDelete ? 1 : 0)
                                }
                                className="table-message"
                            >
                                No records found.
                            </td>
                        </tr>
                    ) : (
                        data.map((item, index) => (
                            <tr key={item.id ?? index}>
                                {columns.map((column) => (
                                    <td key={column.key}>
                                        {column.render
                                            ? column.render(item[column.key], item)
                                            : item[column.key] ?? "-"}
                                    </td>
                                ))}

                                {(onView || onEdit || onDelete) && (
                                    <td className="table-actions">
                                        {onView && (
                                            <button
                                                type="button"
                                                title="View"
                                                onClick={() => onView(item)}
                                            >
                                                <Eye size={17} />
                                            </button>
                                        )}

                                        {onEdit && (
                                            <button
                                                type="button"
                                                title="Edit"
                                                onClick={() => onEdit(item)}
                                            >
                                                <Pencil size={17} />
                                            </button>
                                        )}

                                        {onDelete && (
                                            <button
                                                type="button"
                                                title="Delete"
                                                onClick={() => onDelete(item)}
                                            >
                                                <Trash2 size={17} />
                                            </button>
                                        )}
                                    </td>
                                )}
                            </tr>
                        ))
                    )}
                </tbody>
            </table>
        </div>
    );
};

export default DataTable;
