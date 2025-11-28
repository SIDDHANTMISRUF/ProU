import express from 'express';
import { z } from 'zod';
import { getDb } from '../utils/database.js';

const router = express.Router();

const taskSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().optional(),
  status: z.enum(['Pending', 'In Progress', 'Completed']).optional(),
  priority: z.enum(['Low', 'Medium', 'High']).optional(),
  due_date: z.string().optional(),
  assigned_to: z.number().int().positive()
});

// GET /api/tasks
router.get('/', async (req, res) => {
  try {
    const { status, priority, assigned_to, search } = req.query;
    const db = await getDb();
    
    let query = `
      SELECT t.*, e.name as employee_name, e.role as employee_role 
      FROM tasks t 
      JOIN employees e ON t.assigned_to = e.id 
      WHERE 1=1
    `;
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
    
    if (search) {
      query += ' AND (t.title LIKE ? OR t.description LIKE ? OR e.name LIKE ?)';
      const searchTerm = `%${search}%`;
      params.push(searchTerm, searchTerm, searchTerm);
    }
    
    query += ' ORDER BY t.created_at DESC';
    
    const tasks = await db.all(query, params);
    res.json(tasks);
  } catch (error) {
    console.error('Get tasks error:', error);
    res.status(500).json({ error: 'Failed to fetch tasks' });
  }
});

// GET /api/tasks/:id
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const db = await getDb();
    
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
    console.error('Get task error:', error);
    res.status(500).json({ error: 'Failed to fetch task' });
  }
});

// POST /api/tasks
router.post('/', async (req, res) => {
  try {
    const validation = taskSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({ 
        error: 'Validation failed', 
        details: validation.error.issues 
      });
    }
    
    const { title, description, status, priority, due_date, assigned_to } = validation.data;
    const db = await getDb();
    
    // Verify employee exists
    const employee = await db.get('SELECT id FROM employees WHERE id = ?', assigned_to);
    if (!employee) {
      return res.status(404).json({ error: 'Employee not found' });
    }
    
    const result = await db.run(
      `INSERT INTO tasks (title, description, status, priority, due_date, assigned_to) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        title, 
        description || null, 
        status || 'Pending', 
        priority || 'Medium', 
        due_date || null, 
        assigned_to
      ]
    );
    
    const task = await db.get(`
      SELECT t.*, e.name as employee_name, e.role as employee_role 
      FROM tasks t 
      JOIN employees e ON t.assigned_to = e.id 
      WHERE t.id = ?
    `, result.lastID);
    
    res.status(201).json(task);
  } catch (error) {
    console.error('Create task error:', error);
    res.status(500).json({ error: 'Failed to create task' });
  }
});

// PUT /api/tasks/:id
router.put('/:id', async (req, res) => {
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
    
    // If reassigning, verify new employee exists
    if (updates.assigned_to) {
      const employee = await db.get('SELECT id FROM employees WHERE id = ?', updates.assigned_to);
      if (!employee) {
        return res.status(404).json({ error: 'New assigned employee not found' });
      }
    }
    
    const db = await getDb();
    updateValues.push(id);
    
    const result = await db.run(
      `UPDATE tasks SET ${updateFields.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      updateValues
    );
    
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Task not found' });
    }
    
    const task = await db.get(`
      SELECT t.*, e.name as employee_name, e.role as employee_role 
      FROM tasks t 
      JOIN employees e ON t.assigned_to = e.id 
      WHERE t.id = ?
    `, id);
    
    res.json(task);
  } catch (error) {
    console.error('Update task error:', error);
    res.status(500).json({ error: 'Failed to update task' });
  }
});

// DELETE /api/tasks/:id
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const db = await getDb();
    
    const result = await db.run('DELETE FROM tasks WHERE id = ?', id);
    
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Task not found' });
    }
    
    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    console.error('Delete task error:', error);
    res.status(500).json({ error: 'Failed to delete task' });
  }
});

export default router;