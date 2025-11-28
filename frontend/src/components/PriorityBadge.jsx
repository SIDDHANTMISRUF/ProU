import React from 'react';

const PriorityBadge = ({ priority }) => {
  const getPriorityConfig = (priority) => {
    const config = {
      'Low': {
        bgColor: 'bg-gray-100',
        textColor: 'text-gray-800',
        emoji: '🔽',
        title: 'Low Priority'
      },
      'Medium': {
        bgColor: 'bg-orange-100',
        textColor: 'text-orange-800', 
        emoji: '🟡',
        title: 'Medium Priority'
      },
      'High': {
        bgColor: 'bg-red-100',
        textColor: 'text-red-800',
        emoji: '🔺',
        title: 'High Priority'
      },
      'Urgent': {
        bgColor: 'bg-red-500',
        textColor: 'text-white',
        emoji: '🚨',
        title: 'Urgent Priority'
      }
    };
    
    return config[priority] || {
      bgColor: 'bg-gray-100',
      textColor: 'text-gray-800',
      emoji: '❓',
      title: 'Unknown Priority'
    };
  };

  const { bgColor, textColor, emoji, title } = getPriorityConfig(priority);

  return (
    <span 
      className={`inline-flex items-center px-2 py-1 text-xs font-medium rounded ${bgColor} ${textColor}`}
      title={title}
    >
      <span className="mr-1">{emoji}</span>
      {priority}
    </span>
  );
};

// Additional component for compact priority display
export const PriorityIcon = ({ priority, size = 'sm' }) => {
  const getPriorityIcon = (priority) => {
    const icons = {
      'Low': '🔽',
      'Medium': '🟡', 
      'High': '🔺',
      'Urgent': '🚨'
    };
    return icons[priority] || '❓';
  };

  const sizes = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-base'
  };

  return (
    <span 
      className={sizes[size]}
      title={`${priority} Priority`}
    >
      {getPriorityIcon(priority)}
    </span>
  );
};

export default PriorityBadge;