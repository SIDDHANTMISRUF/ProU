import express from 'express';
import { getDb } from '../utils/database.js';

const router = express.Router();

// GET /api/dashboard
router.get('/', async (req, res) => {
  try {
    const db = await getDb();
    
    // Basic statistics
    const stats = await db.get(`
      SELECT 
        COUNT(*) as total_tasks,
        SUM(CASE WHEN status = 'Completed' THEN 1 ELSE 0 END) as completed_tasks,
        SUM(CASE WHEN status = 'In Progress' THEN 1 ELSE 0 END) as in_progress_tasks,
        SUM(CASE WHEN status = 'Pending' THEN 1 ELSE 0 END) as pending_tasks,
        COUNT(DISTINCT assigned_to) as active_employees
      FROM tasks
    `);
    
    // Priority distribution
    const priorityStats = await db.all(`
      SELECT priority, COUNT(*) as count 
      FROM tasks 
      GROUP BY priority
      ORDER BY 
        CASE priority 
          WHEN 'High' THEN 1
          WHEN 'Medium' THEN 2
          WHEN 'Low' THEN 3
        END
    `);
    
    // Status distribution
    const statusStats = await db.all(`
      SELECT status, COUNT(*) as count 
      FROM tasks 
      GROUP BY status
      ORDER BY status
    `);
    
    // Employee task counts
    const employeeStats = await db.all(`
      SELECT 
        e.name,
        e.role,
        COUNT(t.id) as total_tasks,
        SUM(CASE WHEN t.status = 'Completed' THEN 1 ELSE 0 END) as completed_tasks
      FROM employees e
      LEFT JOIN tasks t ON e.id = t.assigned_to
      GROUP BY e.id
      ORDER BY total_tasks DESC
      LIMIT 5
    `);
    
    // Recent activities
    const recentActivities = await db.all(`
      SELECT 
        t.title,
        t.status,
        t.priority,
        e.name as employee_name,
        t.created_at
      FROM tasks t
      JOIN employees e ON t.assigned_to = e.id
      ORDER BY t.created_at DESC
      LIMIT 10
    `);
    
    // Overdue tasks
    const overdueTasks = await db.all(`
      SELECT 
        t.title,
        t.due_date,
        e.name as employee_name
      FROM tasks t
      JOIN employees e ON t.assigned_to = e.id
      WHERE t.due_date < DATE('now') 
        AND t.status != 'Completed'
      ORDER BY t.due_date ASC
      LIMIT 5
    `);
    
    res.json({
      overview: {
        ...stats,
        completion_rate: stats.total_tasks > 0 
          ? Math.round((stats.completed_tasks / stats.total_tasks) * 100) 
          : 0
      },
      distributions: {
        priority: priorityStats,
        status: statusStats
      },
      top_employees: employeeStats,
      recent_activities: recentActivities,
      overdue_tasks: overdueTasks,
      last_updated: new Date().toISOString()
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard data' });
  }
});

export default router;