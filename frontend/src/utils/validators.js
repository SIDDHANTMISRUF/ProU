export const validateTask = (taskData) => {
  const errors = {};

  if (!taskData.title?.trim()) {
    errors.title = 'Task title is required';
  }

  if (taskData.title?.length > 200) {
    errors.title = 'Task title must be less than 200 characters';
  }

  if (taskData.dueDate && new Date(taskData.dueDate) < new Date()) {
    errors.dueDate = 'Due date cannot be in the past';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

export const validateEmployee = (employeeData) => {
  const errors = {};

  if (!employeeData.name?.trim()) {
    errors.name = 'Employee name is required';
  }

  if (!employeeData.email?.trim()) {
    errors.email = 'Email is required';
  } else if (!/\S+@\S+\.\S+/.test(employeeData.email)) {
    errors.email = 'Email is invalid';
  }

  if (!employeeData.role?.trim()) {
    errors.role = 'Role is required';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};