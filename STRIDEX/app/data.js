export function day(delta=0,month=false){
 const d=new Date()
 if(month){d.setDate(1);d.setMonth(d.getMonth()+delta)}else d.setDate(d.getDate()+delta)
 return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
}
export const id=()=>crypto.randomUUID()
export const total=(list,key)=>+list.reduce((s,r)=>s+r[key],0).toFixed(2)
export const clock=s=>[Math.floor(s/3600),Math.floor(s/60)%60,Math.floor(s)%60].map(n=>String(n).padStart(2,'0')).join(':')
export const pace=(s,k)=>k&&s?Math.floor(Math.round(s/k)/60)+':'+String(Math.round(s/k)%60).padStart(2,'0'):'—'
export const types=['Running','Walking','Sprint training','Endurance','Recovery','Strength training']
export const levels=['Beginner','Intermediate','Advanced']
export const aims=['Run consistently','Build endurance','Get faster','Stay active','Build strength']
export const slots=['Breakfast','Lunch','Snacks','Dinner']
export const foods=[['Berry oats','1 bowl',360,12,56,10],['Vegetable rice','1 plate',480,15,78,12],['Fresh fruit','1 cup',108,1,26,0],['Pesto pasta','1 bowl',520,18,76,16]]
export const targets=['Daily run (km)','Weekly distance (km)','Monthly workouts','Daily calories (kcal)','Daily water (ml)']
export function blank(profile={}){return {profile:{name:'Runner',username:'',age:20,level:levels[0],goal:aims[0],height:0,weight:0,photo:'',...profile},records:[],water:{},meals:[],goals:[5,30,20,2100,2500],plans:[]}}
export function sample(){
 let d=blank({name:'Rahul',username:'rahul',level:levels[1],height:178,weight:70})
 d.records=[5.2,3.1,0,6.3,2.4,0,7.8,3.8,0,2,4.5,6.2,5.1,0,5.4,6.1,0,4,0,6,3.8,5,0,6,4,2,5.1,0,6.8,0].flatMap((km,i)=>km?[{id:'demo-'+i,date:day(-i),name:['Morning run','Easy run','Lunch run','Tempo run'][i%4],type:types[0],km,seconds:i?Math.round(km*(352+i%6*13)):1938,kcal:Math.round(km*79.2),steps:Math.round(km*1505.77)}]:[])
 d.plans=['Evening recovery','Sprint intervals','Weekend endurance'].map((name,i)=>({name,type:types[[4,2,3][i]],date:day(i),id:'plan'+i,minutes:[15,25,45][i],intensity:['Easy','Hard','Moderate'][i],exercises:['Easy walk, mobility, stretching','Warm-up, 6 short sprints, cool down','Steady run, walking cool down'][i]}))
 d.water[day()]=1250
 d.meals=foods.slice(0,3).map(([name,size,kcal,p,c,f],slot)=>({name,size,kcal,p,c,f,slot,pic:slot,id:'meal'+slot,date:day()}))
 return d
}
export async function api(action,body={}){
 let r=await fetch('/api/account',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,...body})})
 const data=await r.json().catch(()=>({error:'Server unavailable. Please retry.'}))
 if(!r.ok||data.error)throw Error(data.error||'Unable to connect.')
 return data
}
