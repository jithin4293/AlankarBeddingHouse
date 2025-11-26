import React,{useState} from 'react';
export default function Register({apiBase}){
  const [name,setName]=useState('');
  const [email,setEmail]=useState('');
  const [phone,setPhone]=useState('');
  const [password,setPassword]=useState('');
  const [msg,setMsg]=useState('');

  async function submit(e){
    e.preventDefault();
    const res=await fetch(`${apiBase}/api/auth/register`,{
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({name,email,phone,password})
    });
    const data=await res.json();
    if(!res.ok) setMsg(data.message);
    else setMsg("Registered! Please login.");
  }

  return (
    <div style={{display:'flex',justifyContent:'center',paddingTop:40}}>
      <div style={{background:'#fff',padding:20,width:360,boxShadow:'0 1px 4px rgba(0,0,0,.2)'}}>
        <h2>Create Account</h2>
        <form onSubmit={submit}>
          <input placeholder="Name" value={name} onChange={e=>setName(e.target.value)} style={{width:'100%',marginBottom:10}}/>
          <input placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} style={{width:'100%',marginBottom:10}}/>
          <input placeholder="Phone" value={phone} onChange={e=>setPhone(e.target.value)} style={{width:'100%',marginBottom:10}}/>
          <input type="password" placeholder="Password" value={password} onChange={e=>setPassword(e.target.value)} style={{width:'100%',marginBottom:10}}/>
          <button style={{width:'100%',padding:10,background:'#f0c14b'}}>Register</button>
        </form>
        {msg && <p>{msg}</p>}
      </div>
    </div>
  );
}