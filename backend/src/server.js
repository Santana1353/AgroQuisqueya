import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import sql from 'mssql';
const app=express();
app.use(cors({origin:process.env.FRONTEND_ORIGIN || 'http://localhost:3000'}));
app.use(express.json());
app.get('/api/health',(_,res)=>res.json({status:'ok'}));
let pool;
app.get('/api/productos',async (_,res)=>{
 try {
  pool ??= await sql.connect({server:process.env.DB_SERVER||'localhost',port:Number(process.env.DB_PORT||1433),database:process.env.DB_NAME,user:process.env.DB_USER,password:process.env.DB_PASSWORD,options:{encrypt:true,trustServerCertificate:process.env.NODE_ENV!=='production'}});
  const result=await pool.request().query('SELECT * FROM dbo.Productos WHERE active=1');
  res.json(result.recordset.map(({minQty,wholesalePrice,active,...p})=>({...p,active:Boolean(active),wholesale:minQty==null?null:{minQty,price:wholesalePrice}})));
 } catch(e){console.error(e.message);res.status(503).json({error:'Base de datos no disponible'});}
});
app.listen(Number(process.env.PORT||4000),()=>console.log('API AgroQuisqueya iniciada'));
