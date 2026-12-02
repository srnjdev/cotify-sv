// Entorno QA aislado. No se importa ni modifica la base personal.
import 'dotenv/config';
import express from 'express';
import {createApp} from '../../../../server/app.ts';
import {openDatabase} from '../../../../server/db.ts';
const db=openDatabase('./data/entregable2-qa.sqlite');
let pdfDown=false;
const config={db,jwtSecret:process.env.JWT_SECRET!,pdfSecret:process.env.PDF_SERVICE_SECRET!,get pdfUrl(){return pdfDown?'http://127.0.0.1:3999':'http://127.0.0.1:3002'},corsOrigin:'http://localhost:8081'};
const api=createApp(config).listen(3001,'0.0.0.0',()=>console.log('QA aislado listo:3001'));
const control=express();control.use(express.json());
control.post('/control',(req,res)=>{pdfDown=!!req.body.pdfDown;res.json({pdfDown})});
control.post('/fecha',(req,res)=>{
 const row=db.prepare('SELECT body FROM quotes WHERE owner=? AND id=?').get(req.body.owner,req.body.id) as {body:string}|undefined;
 if(!row)return res.sendStatus(404);
 const q=JSON.parse(row.body);q.updatedAt=req.body.date;
 db.prepare('UPDATE quotes SET body=? WHERE owner=? AND id=?').run(JSON.stringify(q),req.body.owner,req.body.id);
 res.json({id:q.id,updatedAt:q.updatedAt});
});
const ctl=control.listen(3109,'127.0.0.1');
process.on('SIGTERM',()=>{api.close();ctl.close();db.close();process.exit(0)});
