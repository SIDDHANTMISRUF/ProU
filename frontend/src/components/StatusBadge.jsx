import React from 'react';

const StatusBadge = ({ status }) => {
  const getStatusConfig = (status) => {
    const config = {
      'Pending': {
        bgColor: 'bg-yellow-100',
        textColor: 'text-yellow-800',
        borderColor: 'border-yellow-200',
        emoji: '⏳'
      },
      'In Progress': {
        bgColor: 'bg-blue-100', 
        textColor: 'text-blue-800',
        borderColor: 'border-blue-200',
        emoji: '🔄'
      },
      'Completed': {
        bgColor: 'bg-green-100',
        textColor: 'text-green-800', 
        borderColor: 'border-green-200',
        emoji: '✅'
      },
      'Under Review': {
        bgColor: 'bg-purple-100',
        textColor: 'text-purple-800',
        borderColor: 'border-purple-200',
        emoji: '👀'
      },
      'Cancelled': {
        bgColor: 'bg-red-100',
        textColor: 'text-red-800',
        borderColor: 'border-red-200',
        emoji: '❌'
      }
    };
    
    return config[status] || {
      bgColor: 'bg-gray-100',
      textColor: 'text-gray-800',
      borderColor: 'border-gray-200',
      emoji: '❓'
    };
  };

  const { bgColor, textColor, borderColor, emoji } = getStatusConfig(status);

  return (
    <span 
      className={`inline-flex items-center px-2 py-1 text-xs font-medium rounded-full border ${bgColor} ${textColor} ${borderColor}`}
      title={`Status: ${status}`}
    >
      <span className="mr-1">{emoji}</span>
      {status}
    </span>
  );
};

export default StatusBadge;