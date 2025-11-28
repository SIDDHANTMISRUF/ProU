export const mockData = {
  employees: [
    {
      id: 1,
      name: "Alice Johnson",
      role: "Frontend Developer",
      email: "alice@company.com",
      avatar: "https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face",
      tasks: [
        { id: 101, title: "Build login page", status: "Completed", priority: "High", dueDate: "2024-01-15" },
        { id: 102, title: "Implement dashboard", status: "In Progress", priority: "Medium", dueDate: "2024-01-20" },
        { id: 103, title: "Fix responsive issues", status: "Pending", priority: "Low", dueDate: "2024-01-25" }
      ]
    },
    {
      id: 2,
      name: "Bob Smith",
      role: "Backend Developer", 
      email: "bob@company.com",
      avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face",
      tasks: [
        { id: 104, title: "API Integration", status: "Pending", priority: "High", dueDate: "2024-01-18" },
        { id: 105, title: "Database optimization", status: "In Progress", priority: "Medium", dueDate: "2024-01-22" }
      ]
    },
    {
      id: 3,
      name: "Carol Davis",
      role: "UI/UX Designer",
      email: "carol@company.com",
      avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face",
      tasks: [
        { id: 106, title: "Design system update", status: "Completed", priority: "Medium", dueDate: "2024-01-10" },
        { id: 107, title: "User testing", status: "In Progress", priority: "High", dueDate: "2024-01-30" }
      ]
    }
  ]
};

// Local storage utilities for bonus challenge
export const saveToLocalStorage = (data) => {
  localStorage.setItem('taskflow-data', JSON.stringify(data));
};

export const loadFromLocalStorage = () => {
  const saved = localStorage.getItem('taskflow-data');
  return saved ? JSON.parse(saved) : mockData;
};