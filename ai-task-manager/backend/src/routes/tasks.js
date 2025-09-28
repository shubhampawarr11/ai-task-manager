const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { client } = require('../models/db');

// Create task
router.post('/', auth, async (req,res) => {
  const { title, description } = req.body;
  if(!title) return res.status(400).json({error:'title required'});
  const r = await client.query('INSERT INTO tasks (user_id,title,description) VALUES ($1,$2,$3) RETURNING *',
    [req.user.id, title, description]);
  res.json(r.rows[0]);
});

// Read user's tasks (admins can see all)
router.get('/', auth, async (req,res) => {
  if(req.user.role === 'Admin'){
    const r = await client.query('SELECT * FROM tasks ORDER BY created_at DESC');
    return res.json(r.rows);
  }
  const r = await client.query('SELECT * FROM tasks WHERE user_id=$1 ORDER BY created_at DESC',[req.user.id]);
  res.json(r.rows);
});

// Update task
router.put('/:id', auth, async (req,res) => {
  const { id } = req.params;
  const { title, description, status } = req.body;
  // ensure ownership or admin
  const t = await client.query('SELECT * FROM tasks WHERE id=$1',[id]);
  if(t.rows.length===0) return res.status(404).json({error:'not found'});
  if(req.user.role!=='Admin' && t.rows[0].user_id !== req.user.id) return res.status(403).json({error:'forbidden'});
  const r = await client.query('UPDATE tasks SET title=$1,description=$2,status=$3 WHERE id=$4 RETURNING *',
    [title||t.rows[0].title, description||t.rows[0].description, status||t.rows[0].status, id]);
  res.json(r.rows[0]);
});

// Delete
router.delete('/:id', auth, async (req,res) => {
  const { id } = req.params;
  const t = await client.query('SELECT * FROM tasks WHERE id=$1',[id]);
  if(t.rows.length===0) return res.status(404).json({error:'not found'});
  if(req.user.role!=='Admin' && t.rows[0].user_id !== req.user.id) return res.status(403).json({error:'forbidden'});
  await client.query('DELETE FROM tasks WHERE id=$1',[id]);
  res.json({ok:true});
});

// Suggest sub-tasks (mock AI)
router.post('/:id/suggest', auth, async (req,res) => {
  const { id } = req.params;
  const t = await client.query('SELECT * FROM tasks WHERE id=$1',[id]);
  if(t.rows.length===0) return res.status(404).json({error:'not found'});
  // Mock suggestion - in a real implementation call an AI API
  const title = t.rows[0].title || '';
  const suggestions = [
    `Research requirements for "${title}"`,
    `Break down "${title}" into 3 steps`,
    `Create initial prototype for "${title}"`,
    `Write tests for "${title}"`
  ];
  res.json({suggestions});
});

// Accept suggestions - create subtasks
router.post('/:id/subtasks', auth, async (req,res) => {
  const { id } = req.params;
  const { subtasks } = req.body; // array of {title}
  if(!Array.isArray(subtasks)) return res.status(400).json({error:'subtasks array required'});
  const created = [];
  for(const s of subtasks){
    const r = await client.query('INSERT INTO subtasks (task_id,title) VALUES ($1,$2) RETURNING *',[id,s.title]);
    created.push(r.rows[0]);
  }
  res.json(created);
});

module.exports = router;
