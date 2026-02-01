import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { Task } from '../types';
import { Calendar, AlertCircle, BarChart2 } from 'lucide-react';
import { format } from 'date-fns';

interface TaskCardProps {
    task: Task;
    onClick?: () => void;
}

export const TaskCard: React.FC<TaskCardProps> = ({ task, onClick }) => {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({
        id: task.id,
        data: {
            type: 'Task',
            task,
        },
    });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
    };

    const priorityClass = {
        Low: 'priority-low',
        Medium: 'priority-medium',
        High: 'priority-high',
    };

    return (
        <div
            ref={setNodeRef}
            style={style}
            {...attributes}
            {...listeners}
            className="task-card group relative"
            onClick={onClick}
        >
            <div className="flex justify-between items-start">
                <h3 className="task-title flex-1 hover:text-[var(--color-primary)] transition-colors">{task.title}</h3>
            </div>

            <p className="task-desc">{task.description}</p>

            <div className="task-meta">
                <div className="task-meta-item">
                    <Calendar size={14} />
                    {task.createdAt && <span>{format(new Date(task.createdAt), 'dd MMM')}</span>}
                </div>
                <div className={`task-meta-item ${priorityClass[task.priority]}`}>
                    <AlertCircle size={14} />
                    <span>{task.priority}</span>
                </div>
                <div className="task-meta-item">
                    <BarChart2 size={14} />
                    <span>{task.difficulty}</span>
                </div>
                <div className="tag-estimate">
                    {task.estimate}
                </div>
            </div>
            {task.notes && (
                <div className="task-notes">
                    {task.notes}
                </div>
            )}
        </div>
    );
};
