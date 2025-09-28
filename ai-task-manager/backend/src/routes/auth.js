const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { client } = require('../models/db');

const JWT_SECRET = process.env.JWT_SECRET || 'devsecret';

router.post('/register', async (req, res) => {
  const { name, email, password } = req.body;
  if(!email || !password) return res.status(400).json({error:'email and password required'});
  const hashed = await bcrypt.hash(password, 10);
  try{
    const r = await client.query(
      'INSERT INTO users (name,email,password) VALUES ($1,$2,$3) RETURNING id,name,email,role',
      [name,email,hashed]
    );
    const user = r.rows[0];
    const token = jwt.sign({id:user.id,role:user.role}, JWT_SECRET);
    res.json({user, token});
  }catch(err){
    console.error(err);
    res.status(400).json({error:'email may already exist'});
  }
});

router.post('/login', async (req,res) => {
  const { email, password } = req.body;
  if(!email||!password) return res.status(400).json({error:'email and password required'});
  const r = await client.query('SELECT id,name,email,password,role FROM users WHERE email=$1',[email]);
  if(r.rows.length===0) return res.status(401).json({error:'invalid credentials'});
  const u = r.rows[0];
  const ok = await bcrypt.compare(password,u.password);
  if(!ok) return res.status(401).json({error:'invalid credentials'});
  const token = jwt.sign({id:u.id,role:u.role}, JWT_SECRET);
  res.json({user:{id:u.id,name:u.name,email:u.email,role:u.role}, token});
});

module.exports = router;
