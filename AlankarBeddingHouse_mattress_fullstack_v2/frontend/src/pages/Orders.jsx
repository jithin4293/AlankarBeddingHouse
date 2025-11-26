import React,{useEffect,useState} from 'react';
export default function Orders({apiBase,token}){
  const [orders,setOrders]=useState([]);
  useEffect(()=>{
    fetch(`${apiBase}/api/orders/user`,{headers:{Authorization:`Bearer ${token}`}})
      .then(r=>r.json()).then(setOrders);
  },[]);
  return (<div style={{maxWidth:900,margin:'20px auto'}}>
    <h2>Your Orders</h2>
    {orders.map(o=>(
      <div key={o.id} style={{background:'#fff',marginBottom:10,padding:10}}>
        <p><b>Date:</b> {o.created_at}</p>
        <p><b>Total:</b> ₹{o.items.reduce((s,i)=>s+i.product.price*i.qty,0)}</p>
      </div>
    ))}
  </div>);
}