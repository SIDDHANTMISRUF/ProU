import express from 'express';
import { z } from 'zod';
import { getDb } from '../utils/database.js';

const router = express.Router();

const employeeSchema = z.object({
  name: z.string().min(2).max(100),
  role: z.string().min(2).max(100),
  email: z.string().email()
});

// GET /api/employees
router.get('/', async (req, res) => {
  try {
    const { include_tasks } = req.query;
    const db = await getDb();
    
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
        ORDER BY e.name
      `);
      
      employees = employees.map(emp => ({
        ...emp,
        tasks: emp.tasks[0] ? JSON.parse(emp.tasks) : []
      }));
    } else {
      employees = await db.all('SELECT * FROM employees ORDER BY name');
    }
    
    res.json(employees);
  } catch (error) {
    console.error('Get employees error:', error);
    res.status(500).json({ error: 'Failed to fetch employees' });
  }
});

// GET /api/employees/:id
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const db = await getDb();
    
    const employee = await db.get('SELECT * FROM employees WHERE id = ?', id);
    if (!employee) {
      return res.status(404).json({ error: 'Employee not found' });
    }
    
    const tasks = await db.all(`
      SELECT * FROM tasks 
      WHERE assigned_to = ? 
      ORDER BY created_at DESC
    `, id);
    
    employee.tasks = tasks;
    res.json(employee);
  } catch (error) {
    console.error('Get employee error:', error);
    res.status(500).json({ error: 'Failed to fetch employee' });
  }
});

// POST /api/employees
router.post('/', async (req, res) => {
  try {
    const validation = employeeSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({ 
        error: 'Validation failed', 
        details: validation.error.issues 
      });
    }
    
    const { name, role, email } = validation.data;
    const db = await getDb();
    
    // Check for existing email
    const existing = await db.get('SELECT id FROM employees WHERE email = ?', email);
    if (existing) {
      return res.status(409).json({ error: 'Employee with this email already exists' });
    }
    
    const result = await db.run(
      'INSERT INTO employees (name, role, email) VALUES (?, ?, ?)',
      [name, role, email]
    );
    
    const employee = await db.get('SELECT * FROM employees WHERE id = ?', result.lastID);
    res.status(201).json(employee);
  } catch (error) {
    console.error('Create employee error:', error);
    res.status(500).json({ error: 'Failed to create employee' });
  }
});

// PUT /api/employees/:id
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const validation = employeeSchema.safeParse(req.body);
    
    if (!validation.success) {
      return res.status(400).json({ 
        error: 'Validation failed', 
        details: validation.error.issues 
      });
    }
    
    const { name, role, email } = validation.data;
    const db = await getDb();
    
    // Check if employee exists
    const existing = await db.get('SELECT id FROM employees WHERE id = ?', id);
    if (!existing) {
      return res.status(404).json({ error: 'Employee not found' });
    }
    
    // Check for email conflict with other employees
    const emailConflict = await db.get(
      'SELECT id FROM employees WHERE email = ? AND id != ?',
      [email, id]
    );
    if (emailConflict) {
      return res.status(409).json({ error: 'Email already in use by another employee' });
    }
    
    await db.run(
      'UPDATE employees SET name = ?, role = ?, email = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [name, role, email, id]
    );
    
    const employee = await db.get('SELECT * FROM employees WHERE id = ?', id);
    res.json(employee);
  } catch (error) {
    console.error('Update employee error:', error);
    res.status(500).json({ error: 'Failed to update employee' });
  }
});

// DELETE /api/employees/:id
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const db = await getDb();
    
    const result = await db.run('DELETE FROM employees WHERE id = ?', id);
    
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Employee not found' });
    }
    
    res.json({ message: 'Employee deleted successfully' });
  } catch (error) {
    console.error('Delete employee error:', error);
    res.status(500).json({ error: 'Failed to delete employee' });
  }
});

export default router;