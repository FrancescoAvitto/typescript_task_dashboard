import React from 'react';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { useDroppable } from '@dnd-kit/core';
import type { Column as ColumnType, Task } from '../types';
import { TaskCard } from './TaskCard';

interface ColumnProps {
    column: ColumnType;
    tasks: Task[];
    onEditTask?: (task: Task) => void;
    onDeleteTask?: (taskId: string) => void;
}

export const Column: React.FC<ColumnProps> = ({ column, tasks, onEditTask, onDeleteTask }) => {
    const { setNodeRef } = useDroppable({
        id: column.id,
        data: {
            type: 'Column',
            column,
        }
    });

    return (
        <div className="column">
            <div className="column-header">
                <span>{column.title}</span>
                <span className="badge-count">{tasks.length}</span>
            </div>
            <div ref={setNodeRef} className="column-body">
                <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
                    {tasks.map((task) => (
                        <TaskCard
                            key={task.id}
                            task={task}
                            onClick={() => onEditTask?.(task)}
                            onDelete={() => onDeleteTask?.(task.id)}
                        />
                    ))}
                    {tasks.length === 0 && (
                        <div className="empty-state">
                            Drop here
                        </div>
                    )}
                </SortableContext>
            </div>
        </div>
    );
};
