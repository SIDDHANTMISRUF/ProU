-- Enable foreign key support
PRAGMA foreign_keys = ON;

-- Employees table
CREATE TABLE IF NOT EXISTS employees (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name VARCHAR(100) NOT NULL,
    role VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    avatar_url VARCHAR(500),
    department VARCHAR(100),
    hire_date DATE DEFAULT CURRENT_DATE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Tasks table
CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    status VARCHAR(50) DEFAULT 'Pending' CHECK(status IN ('Pending', 'In Progress', 'Completed')),
    priority VARCHAR(50) DEFAULT 'Medium' CHECK(priority IN ('Low', 'Medium', 'High')),
    due_date DATE,
    estimated_hours INTEGER,
    actual_hours INTEGER,
    assigned_to INTEGER NOT NULL,
    created_by INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (assigned_to) REFERENCES employees (id) ON DELETE CASCADE,
    FOREIGN KEY (created_by) REFERENCES employees (id) ON DELETE SET NULL
);

-- Task comments table for bonus features
CREATE TABLE IF NOT EXISTS task_comments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    task_id INTEGER NOT NULL,
    employee_id INTEGER NOT NULL,
    comment TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (task_id) REFERENCES tasks (id) ON DELETE CASCADE,
    FOREIGN KEY (employee_id) REFERENCES employees (id) ON DELETE CASCADE
);

-- Task attachments table for bonus features
CREATE TABLE IF NOT EXISTS task_attachments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    task_id INTEGER NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    file_path VARCHAR(500) NOT NULL,
    file_size INTEGER,
    uploaded_by INTEGER NOT NULL,
    uploaded_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (task_id) REFERENCES tasks (id) ON DELETE CASCADE,
    FOREIGN KEY (uploaded_by) REFERENCES employees (id) ON DELETE CASCADE
);

-- Indexes for better performance
CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status);
CREATE INDEX IF NOT EXISTS idx_tasks_priority ON tasks(priority);
CREATE INDEX IF NOT EXISTS idx_tasks_assigned_to ON tasks(assigned_to);
CREATE INDEX IF NOT EXISTS idx_tasks_due_date ON tasks(due_date);
CREATE INDEX IF NOT EXISTS idx_employees_email ON employees(email);
CREATE INDEX IF NOT EXISTS idx_employees_department ON employees(department);

-- Triggers for updated_at timestamps
CREATE TRIGGER IF NOT EXISTS update_employee_timestamp 
AFTER UPDATE ON employees
BEGIN
    UPDATE employees SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;

CREATE TRIGGER IF NOT EXISTS update_task_timestamp 
AFTER UPDATE ON tasks
BEGIN
    UPDATE tasks SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;

-- Sample data
INSERT OR IGNORE INTO employees (id, name, role, email, department) VALUES
(1, 'Alice Johnson', 'Frontend Developer', 'alice@company.com', 'Engineering'),
(2, 'Bob Smith', 'Backend Developer', 'bob@company.com', 'Engineering'),
(3, 'Carol Davis', 'UI/UX Designer', 'carol@company.com', 'Design'),
(4, 'David Wilson', 'Project Manager', 'david@company.com', 'Management'),
(5, 'Eva Brown', 'QA Engineer', 'eva@company.com', 'Quality Assurance');

INSERT OR IGNORE INTO tasks (id, title, description, status, priority, due_date, assigned_to) VALUES
(1, 'Build login page', 'Create responsive login page with form validation and error handling', 'Completed', 'High', '2024-01-15', 1),
(2, 'Implement dashboard', 'Build main dashboard with statistics charts and task overview', 'In Progress', 'High', '2024-01-20', 1),
(3, 'API Integration', 'Integrate frontend with backend REST APIs with proper error handling', 'Pending', 'High', '2024-01-18', 2),
(4, 'Database optimization', 'Optimize database queries and add proper indexing', 'In Progress', 'Medium', '2024-01-22', 2),
(5, 'Design system update', 'Update component library and design tokens for consistency', 'Completed', 'Medium', '2024-01-10', 3),
(6, 'User testing', 'Conduct user testing sessions and gather feedback', 'In Progress', 'High', '2024-01-30', 3),
(7, 'Project planning', 'Create detailed project plan with milestones and deliverables', 'Completed', 'Medium', '2024-01-05', 4),
(8, 'Quality assurance', 'Perform comprehensive testing across all application features', 'Pending', 'High', '2024-01-25', 5);