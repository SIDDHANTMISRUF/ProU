import React from 'react';
import { Search, Filter } from 'lucide-react';

export default function FilterBar({ filters, onFilterChange }) {
  const handleStatusChange = (status) => {
    onFilterChange(prev => ({
      ...prev,
      status: prev.status === status ? 'all' : status
    }));
  };

  const handleSearchChange = (search) => {
    onFilterChange(prev => ({
      ...prev,
      search
    }));
  };

  const statusFilters = [
    { value: 'all', label: 'All', color: 'gray' },
    { value: 'Pending', label: 'Pending', color: 'yellow' },
    { value: 'In Progress', label: 'In Progress', color: 'blue' },
    { value: 'Completed', label: 'Completed', color: 'green' }
  ];

  return (
    <div className="bg-white rounded-xl shadow-sm border p-6">
      <div className="flex flex-col lg:flex-row gap-4">
        {/* Search Input */}
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <input
              type="text"
              placeholder="Search employees, roles, or tasks..."
              value={filters.search}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        {/* Status Filters */}
        <div className="flex flex-wrap gap-2">
          {statusFilters.map(({ value, label, color }) => (
            <button
              key={value}
              onClick={() => handleStatusChange(value)}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                filters.status === value
                  ? `bg-${color}-100 text-${color}-800 border border-${color}-200`
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Active Filters Display */}
      <div className="flex flex-wrap gap-2 mt-3">
        {filters.search && (
          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800">
            Search: "{filters.search}"
            <button
              onClick={() => handleSearchChange('')}
              className="ml-1 hover:text-blue-900"
            >
              ×
            </button>
          </span>
        )}
        {filters.status !== 'all' && (
          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-yellow-100 text-yellow-800">
            Status: {filters.status}
            <button
              onClick={() => handleStatusChange('all')}
              className="ml-1 hover:text-yellow-900"
            >
              ×
            </button>
          </span>
        )}
      </div>
    </div>
  );
}