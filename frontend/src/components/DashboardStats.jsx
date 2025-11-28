import React from 'react';
import { Users, CheckSquare, Clock, AlertCircle } from 'lucide-react';

const StatCard = ({ icon, label, value, color }) => (
  <div className="bg-white rounded-xl shadow-sm border p-6">
    <div className="flex items-center">
      <div className={`p-3 rounded-lg ${color} mr-4`}>
        {icon}
      </div>
      <div>
        <p className="text-sm font-medium text-gray-600">{label}</p>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
      </div>
    </div>
  </div>
);

export default function DashboardStats({ totalTasks, completedTasks, pendingTasks, inProgressTasks }) {
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      <StatCard
        icon={<CheckSquare className="h-6 w-6 text-green-600" />}
        label="Total Tasks"
        value={totalTasks}
        color="bg-green-50"
      />
      <StatCard
        icon={<Users className="h-6 w-6 text-blue-600" />}
        label="Completed"
        value={completedTasks}
        color="bg-blue-50"
      />
      <StatCard
        icon={<Clock className="h-6 w-6 text-yellow-600" />}
        label="In Progress"
        value={inProgressTasks}
        color="bg-yellow-50"
      />
      <StatCard
        icon={<AlertCircle className="h-6 w-6 text-red-600" />}
        label="Pending"
        value={pendingTasks}
        color="bg-red-50"
      />
      
      {/* Progress Bar */}
      <div className="col-span-full bg-white rounded-xl shadow-sm border p-6">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium text-gray-700">Overall Progress</span>
          <span className="text-sm font-bold text-blue-600">{completionRate}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3">
          <div 
            className="bg-blue-600 h-3 rounded-full transition-all duration-500"
            style={{ width: `${completionRate}%` }}
          ></div>
        </div>
      </div>
    </div>
  );
}