import { useState, useEffect } from 'react';
import { loadFromLocalStorage, saveToLocalStorage } from '../data/mockData';

export function useEmployees() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate API call delay
    setTimeout(() => {
      const data = loadFromLocalStorage();
      setEmployees(data.employees);
      setLoading(false);
    }, 500);
  }, []);

  const updateEmployees = (newEmployees) => {
    setEmployees(newEmployees);
    saveToLocalStorage({ employees: newEmployees });
  };

  const addTask = (employeeId, taskData) => {
    const newEmployees = employees.map(employee =>
      employee.id === employeeId
        ? {
            ...employee,
            tasks: [...employee.tasks, { ...taskData, id: Date.now() }]
          }
        : employee
    );
    updateEmployees(newEmployees);
  };

  const updateTaskStatus = (employeeId, taskId, newStatus) => {
    const newEmployees = employees.map(employee =>
      employee.id === employeeId
        ? {
            ...employee,
            tasks: employee.tasks.map(task =>
              task.id === taskId ? { ...task, status: newStatus } : task
            )
          }
        : employee
    );
    updateEmployees(newEmployees);
  };

  const deleteTask = (employeeId, taskId) => {
    const newEmployees = employees.map(employee =>
      employee.id === employeeId
        ? {
            ...employee,
            tasks: employee.tasks.filter(task => task.id !== taskId)
          }
        : employee
    );
    updateEmployees(newEmployees);
  };

  return {
    employees,
    loading,
    addTask,
    updateTaskStatus,
    deleteTask
  };
}