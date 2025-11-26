import React,{useEffect,useState} from 'react';
export default function AdminEdit({apiBase,token}){
  const [products,setProducts]=useState([]);
  const [edit,setEdit]=useState(null);
  useEffect(()=>{
    fetch(`${apiBase}/api/products`).then(r=>r.json()).then(setProducts);
  },[]);

  function save(){
    fetch(`${apiBase}/api/admin/products`,{
      method:'POST',
      headers:{'Content-Type':'application/json','Authorization':`Bearer ${token}`},
      body:JSON.stringify(edit)
    }).then(r=>r.json()).then(()=>alert('Saved'));
  }

  return (<div style={{maxWidth:900,margin:'20px auto'}}>
    <h2>Edit Products</h2>
    {products.map(p=>(
      <div key={p.id} onClick={()=>setEdit(p)} style={{padding:10,border:'1px solid #ccc',marginBottom:10}}>
        {p.name}
      </div>
    ))}
    {edit && <div style={{background:'#fff',padding:10}}>
      <input value={edit.name} onChange={e=>setEdit({...edit,name:e.target.value})} style={{width:'100%',marginBottom:10}}/>
      <input value={edit.price} onChange={e=>setEdit({...edit,price:e.target.value})} style={{width:'100%',marginBottom:10}}/>
      <button onClick={save} style={{padding:10,background:'#f0c14b'}}>Save</button>
    </div>}
  </div>);
}