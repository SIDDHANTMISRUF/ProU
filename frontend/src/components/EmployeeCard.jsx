import React from 'react';
import { Plus, Trash2 } from 'lucide-react';

const StatusBadge = ({ status }) => {
  const statusConfig = {
    'Pending': 'bg-yellow-100 text-yellow-800 border-yellow-200',
    'In Progress': 'bg-blue-100 text-blue-800 border-blue-200',
    'Completed': 'bg-green-100 text-green-800 border-green-200'
  };

  return (
    <span className={`px-2 py-1 text-xs font-medium rounded-full border ${statusConfig[status]}`}>
      {status}
    </span>
  );
};

const PriorityBadge = ({ priority }) => {
  const priorityConfig = {
    'High': 'bg-red-100 text-red-800',
    'Medium': 'bg-orange-100 text-orange-800',
    'Low': 'bg-gray-100 text-gray-800'
  };

  return (
    <span className={`px-2 py-1 text-xs font-medium rounded ${priorityConfig[priority]}`}>
      {priority}
    </span>
  );
};

export default function EmployeeCard({ employee, onStatusChange, onDeleteTask, onAddTask }) {
  return (
    <div className="bg-white rounded-xl shadow-sm border hover:shadow-md transition-shadow">
      {/* Employee Header */}
      <div className="p-6 border-b">
        <div className="flex items-center space-x-4">
          <img
            src={employee.avatar}
            alt={employee.name}
            className="h-12 w-12 rounded-full object-cover"
          />
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-900">{employee.name}</h3>
            <p className="text-gray-600">{employee.role}</p>
            <p className="text-sm text-gray-500">{employee.email}</p>
          </div>
          <button
            onClick={onAddTask}
            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
            title="Add Task"
          >
            <Plus className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Tasks List */}
      <div className="p-4 space-y-3 max-h-96 overflow-y-auto">
        {employee.tasks.map(task => (
          <div key={task.id} className="p-3 border rounded-lg hover:border-gray-400 transition-colors">
            <div className="flex justify-between items-start mb-2">
              <h4 className="font-medium text-gray-900 flex-1">{task.title}</h4>
              <button
                onClick={() => onDeleteTask(employee.id, task.id)}
                className="p-1 text-gray-400 hover:text-red-600 transition-colors ml-2"
                title="Delete Task"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
            
            <div className="flex flex-wrap gap-2 mb-3">
              <StatusBadge status={task.status} />
              <PriorityBadge priority={task.priority} />
            </div>

            {task.dueDate && (
              <p className="text-xs text-gray-500 mb-3">
                Due: {new Date(task.dueDate).toLocaleDateString()}
              </p>
            )}

            {/* Status Selector */}
            <select
              value={task.status}
              onChange={(e) => onStatusChange(employee.id, task.id, e.target.value)}
              className="w-full text-sm border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>
          </div>
        ))}

        {employee.tasks.length === 0 && (
          <div className="text-center py-4 text-gray-500">
            No tasks assigned
          </div>
        )}
      </div>
    </div>
  );
}