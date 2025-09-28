import { useState } from 'react';
import axios from 'axios';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

export default function Home(){
  const [email,setEmail]=useState('');
  const [password,setPassword]=useState('');
  const [token,setToken]=useState('');
  const [title,setTitle]=useState('');
  const [tasks,setTasks]=useState([]);
  const [suggestions,setSuggestions]=useState([]);

  async function register(){
    try{
      const r = await axios.post(API+'/auth/register',{name:'User',email,password});
      setToken(r.data.token);
      alert('Registered and logged in!');
    }catch(e){ alert(e.response?.data?.error || e.message) }
  }
  async function login(){
    try{
      const r = await axios.post(API+'/auth/login',{email,password});
      setToken(r.data.token);
      alert('Logged in!');
    }catch(e){ alert(e.response?.data?.error || e.message) }
  }
  async function createTask(){
    try{
      const r = await axios.post(API+'/tasks',{title,description:''},{headers:{Authorization:'Bearer '+token}});
      setTasks([r.data,...tasks]);
      setTitle('');
    }catch(e){ alert(e.response?.data?.error || e.message) }
  }
  async function loadTasks(){
    try{
      const r = await axios.get(API+'/tasks',{headers:{Authorization:'Bearer '+token}});
      setTasks(r.data);
    }catch(e){ alert(e.response?.data?.error || e.message) }
  }
  async function suggest(taskId){
    try{
      const r = await axios.post(API+`/tasks/${taskId}/suggest`,{}, {headers:{Authorization:'Bearer '+token}});
      setSuggestions(r.data.suggestions);
    }catch(e){ alert(e.response?.data?.error || e.message) }
  }
  async function acceptSuggestions(taskId){
    try{
      const payload = suggestions.map(s => ({title:s}));
      await axios.post(API+`/tasks/${taskId}/subtasks`,{subtasks:payload},{headers:{Authorization:'Bearer '+token}});
      alert('Subtasks added (mock)');
      setSuggestions([]);
    }catch(e){ alert(e.response?.data?.error || e.message) }
  }

  return <div className="container">
    <h1>AI-Powered Task Manager (Minimal)</h1>
    <div style={{display:'flex',gap:8}}>
      <input placeholder="email" value={email} onChange={e=>setEmail(e.target.value)} />
      <input placeholder="password" value={password} onChange={e=>setPassword(e.target.value)} />
      <button onClick={register}>Register</button>
      <button onClick={login}>Login</button>
    </div>

    <hr/>
    <div>
      <input placeholder="New task title" value={title} onChange={e=>setTitle(e.target.value)} />
      <button onClick={createTask}>Create Task</button>
      <button onClick={loadTasks}>Load My Tasks</button>
    </div>

    <ul>
      {tasks.map(t=>(
        <li key={t.id} style={{margin:'10px 0',padding:8,border:'1px solid #ddd',borderRadius:6}}>
          <strong>{t.title}</strong> — {t.status}
          <div style={{marginTop:6}}>
            <button onClick={()=>suggest(t.id)}>Suggest Sub-tasks (Mock AI)</button>
          </div>
        </li>
      ))}
    </ul>

    {suggestions.length>0 && (
      <div style={{marginTop:12}}>
        <h3>AI Suggestions</h3>
        <ol>
          {suggestions.map((s,idx)=>(<li key={idx}>{s}</li>))}
        </ol>
        <button onClick={()=>acceptSuggestions(tasks[0]?.id||'')}>Accept All (creates subtasks)</button>
      </div>
    )}
  </div>
}
