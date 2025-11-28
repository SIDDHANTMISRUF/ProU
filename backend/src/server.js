import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import { z } from 'zod';

const app = express();

// Security middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use(limiter);

// Database initialization
let db;
async function initializeDatabase() {
  db = await open({
    filename: './database/taskflow.db',
    driver: sqlite3.Database
  });
  
  // Read and execute schema
  const fs = await import('fs/promises');
  const schema = await fs.readFile('./database/schema.sql', 'utf8');
  await db.exec(schema);
  
  console.log('Database initialized successfully');
}

// Validation schemas
const employeeSchema = z.object({
  name: z.string().min(2).max(100),
  role: z.string().min(2).max(100),
  email: z.string().email()
});

const taskSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().optional(),
  status: z.enum(['Pending', 'In Progress', 'Completed']).optional(),
  priority: z.enum(['Low', 'Medium', 'High']).optional(),
  due_date: z.string().optional(),
  assigned_to: z.number().int().positive()
});

// Error handling middleware
app.use((error, req, res, next) => {
  console.error(error);
  res.status(500).json({ error: 'Internal server error' });
});

// Routes

// Get all employees with their tasks
app.get('/api/employees', async (req, res) => {
  try {
    const { include_tasks } = req.query;
    
    let employees;
    if (include_tasks === 'true') {
      employees = await db.all(`
        SELECT e.*, 
               json_group_array(
                 json_object(
                   'id', t.id,
                   'title', t.title,
                   'description', t.description,
                   'status', t.status,
                   'priority', t.priority,
                   'due_date', t.due_date,
                   'created_at', t.created_at
                 )
               ) as tasks
        FROM employees e
        LEFT JOIN tasks t ON e.id = t.assigned_to
        GROUP BY e.id
      `);
      
      // Parse JSON tasks
      employees = employees.map(emp => ({
        ...emp,
        tasks: emp.tasks[0] ? JSON.parse(emp.tasks) : []
      }));
    } else {
      employees = await db.all('SELECT * FROM employees');
    }
    
    res.json(employees);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch employees' });
  }
});

// Get employee by ID
app.get('/api/employees/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const employee = await db.get('SELECT * FROM employees WHERE id = ?', id);
    if (!employee) {
      return res.status(404).json({ error: 'Employee not found' });
    }
    
    const tasks = await db.all('SELECT * FROM tasks WHERE assigned_to = ?', id);
    employee.tasks = tasks;
    
    res.json(employee);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch employee' });
  }
});

// Create new employee
app.post('/api/employees', async (req, res) => {
  try {
    const validation = employeeSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({ 
        error: 'Validation failed', 
        details: validation.error.issues 
      });
    }
    
    const { name, role, email } = validation.data;
    
    const result = await db.run(
      'INSERT INTO employees (name, role, email) VALUES (?, ?, ?)',
      [name, role, email]
    );
    
    const employee = await db.get('SELECT * FROM employees WHERE id = ?', result.lastID);
    res.status(201).json(employee);
  } catch (error) {
    if (error.message.includes('UNIQUE constraint failed')) {
      return res.status(409).json({ error: 'Employee with this email already exists' });
    }
    res.status(500).json({ error: 'Failed to create employee' });
  }
});

// Get all tasks with filtering
app.get('/api/tasks', async (req, res) => {
  try {
    const { status, priority, assigned_to } = req.query;
    
    let query = 'SELECT t.*, e.name as employee_name, e.role as employee_role FROM tasks t JOIN employees e ON t.assigned_to = e.id WHERE 1=1';
    const params = [];
    
    if (status) {
      query += ' AND t.status = ?';
      params.push(status);
    }
    
    if (priority) {
      query += ' AND t.priority = ?';
      params.push(priority);
    }
    
    if (assigned_to) {
      query += ' AND t.assigned_to = ?';
      params.push(assigned_to);
    }
    
    query += ' ORDER BY t.created_at DESC';
    
    const tasks = await db.all(query, params);
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch tasks' });
  }
});

// Create new task
app.post('/api/tasks', async (req, res) => {
  try {
    const validation = taskSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({ 
        error: 'Validation failed', 
        details: validation.error.issues 
      });
    }
    
    const { title, description, status, priority, due_date, assigned_to } = validation.data;
    
    // Check if employee exists
    const employee = await db.get('SELECT id FROM employees WHERE id = ?', assigned_to);
    if (!employee) {
      return res.status(404).json({ error: 'Employee not found' });
    }
    
    const result = await db.run(
      `INSERT INTO tasks (title, description, status, priority, due_date, assigned_to) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [title, description || null, status || 'Pending', priority || 'Medium', due_date || null, assigned_to]
    );
    
    const task = await db.get(`
      SELECT t.*, e.name as employee_name, e.role as employee_role 
      FROM tasks t 
      JOIN employees e ON t.assigned_to = e.id 
      WHERE t.id = ?
    `, result.lastID);
    
    res.status(201).json(task);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create task' });
  }
});

// Update task
app.put('/api/tasks/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const validation = taskSchema.partial().safeParse(req.body);
    
    if (!validation.success) {
      return res.status(400).json({ 
        error: 'Validation failed', 
        details: validation.error.issues 
      });
    }
    
    const updates = validation.data;
    const allowedFields = ['title', 'description', 'status', 'priority', 'due_date', 'assigned_to'];
    const updateFields = [];
    const updateValues = [];
    
    allowedFields.forEach(field => {
      if (updates[field] !== undefined) {
        updateFields.push(`${field} = ?`);
        updateValues.push(updates[field]);
      }
    });
    
    if (updateFields.length === 0) {
      return res.status(400).json({ error: 'No valid fields to update' });
    }
    
    updateValues.push(id);
    
    await db.run(
      `UPDATE tasks SET ${updateFields.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      updateValues
    );
    
    const task = await db.get(`
      SELECT t.*, e.name as employee_name, e.role as employee_role 
      FROM tasks t 
      JOIN employees e ON t.assigned_to = e.id 
      WHERE t.id = ?
    `, id);
    
    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }
    
    res.json(task);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update task' });
  }
});

// Delete task
app.delete('/api/tasks/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await db.run('DELETE FROM tasks WHERE id = ?', id);
    
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Task not found' });
    }
    
    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete task' });
  }
});

// Dashboard statistics
app.get('/api/dashboard', async (req, res) => {
  try {
    const stats = await db.get(`
      SELECT 
        COUNT(*) as total_tasks,
        SUM(CASE WHEN status = 'Completed' THEN 1 ELSE 0 END) as completed_tasks,
        SUM(CASE WHEN status = 'In Progress' THEN 1 ELSE 0 END) as in_progress_tasks,
        SUM(CASE WHEN status = 'Pending' THEN 1 ELSE 0 END) as pending_tasks,
        COUNT(DISTINCT assigned_to) as active_employees
      FROM tasks
    `);
    
    const priorityStats = await db.all(`
      SELECT priority, COUNT(*) as count 
      FROM tasks 
      GROUP BY priority
    `);
    
    const recentTasks = await db.all(`
      SELECT t.*, e.name as employee_name 
      FROM tasks t 
      JOIN employees e ON t.assigned_to = e.id 
      ORDER BY t.created_at DESC 
      LIMIT 5
    `);
    
    res.json({
      ...stats,
      completion_rate: stats.total_tasks > 0 ? Math.round((stats.completed_tasks / stats.total_tasks) * 100) : 0,
      priority_stats: priorityStats,
      recent_tasks: recentTasks
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch dashboard data' });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    service: 'TaskFlow API'
  });
});

// Initialize and start server
async function startServer() {
  await initializeDatabase();
  
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`📊 API Health: http://localhost:${PORT}/api/health`);
  });
}

startServer().catch(console.error);