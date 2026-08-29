import type {KeepState,Person,Pipeline} from './types';
const ago=(days:number)=>new Date(Date.now()-days*86400000).toISOString();
const future=(days:number)=>new Date(Date.now()+days*86400000).toISOString().slice(0,10);
const make=(id:string,name:string,org:string,role:string,pipeline:Pipeline,last:number,cadence:Person['cadence'],nextAction:string,tags:string[]):Person=>({id,name,org,role,pipeline,lastTouchedAt:ago(last),cadence,nextAction,tags,createdAt:ago(120),updatedAt:ago(last)});
export function seed():KeepState{const people=[
make('p_priya','Priya Shah','Northstar Labs','Founder','active',2,'weekly','Send revised pricing',['founder','investor']),
make('p_maya','Maya Chen','Morrow Studio','Ex-manager','dormant',47,'monthly','Share the team update',['mentor']),
make('p_owen','Owen Brooks','Independent','Product designer','waiting_me',8,'weekly','Send take-home exercise',['hiring']),
make('p_luca','Luca Ferreira','Cedar & Co.','Customer','waiting_them',5,'monthly','Check contract status',['customer']),
make('p_amara','Amara Okafor','Common Room','Community lead','active',12,'monthly','Invite to founder dinner',['community']),
make('p_theo','Theo Martin','Daybreak Capital','Investor','new',3,'quarterly','Send product note',['investor']),
make('p_elena','Elena Rossi','Linea Works','Founder','active',9,'monthly','Book coffee in Milan',['friend','founder']),
make('p_jamal','Jamal Reed','Stripe','Partnerships','new',6,'monthly','Follow up after conference',['conference']),
make('p_sora','Sora Kim','Field Notes','Researcher','waiting_them',18,'monthly','Wait for research links',['research']),
make('p_daniel','Daniel Wolf','Acme Systems','Engineer','active',31,'quarterly','Ask about API migration',['peer']),
make('p_nadia','Nadia Petrova','Independent','Recruiter','dormant',121,'quarterly','Reconnect after summer',['hiring']),
make('p_ines','Ines Duarte','Mesa','Operator','archived',190,'none','',['alumni'])];
const events=people.filter(p=>p.pipeline!=='new').map((p,i)=>({id:`e_seed_${i}`,personId:p.id,kind:i%3===0?'call' as const:'note' as const,at:p.lastTouchedAt!,raw:`Caught up with ${p.name}. ${p.nextAction||'No next action.'}`,summary:p.nextAction}));
const promises=[
{id:'pr_pricing',personId:'p_priya',owner:'me' as const,text:'send revised pricing',due:future(2),status:'open' as const,createdAt:ago(2)},
{id:'pr_takehome',personId:'p_owen',owner:'me' as const,text:'send the take-home exercise',due:future(-2),status:'open' as const,createdAt:ago(8)},
{id:'pr_contract',personId:'p_luca',owner:'them' as const,text:'forward the signed contract',due:future(3),status:'open' as const,createdAt:ago(5)},
{id:'pr_links',personId:'p_sora',owner:'them' as const,text:'share the research links',status:'open' as const,createdAt:ago(18)},
{id:'pr_dinner',personId:'p_amara',owner:'me' as const,text:'send the founder dinner date',due:future(5),status:'open' as const,createdAt:ago(12)},
{id:'pr_note',personId:'p_theo',owner:'me' as const,text:'send a one-page product note',due:future(7),status:'open' as const,createdAt:ago(3)},
{id:'pr_coffee',personId:'p_elena',owner:'me' as const,text:'suggest coffee dates',status:'open' as const,createdAt:ago(9)},
{id:'pr_api',personId:'p_daniel',owner:'them' as const,text:'send API migration notes',status:'open' as const,createdAt:ago(31)},
{id:'pr_intro',personId:'p_priya',owner:'them' as const,text:'introduce me to their CTO',status:'open' as const,createdAt:ago(2)}];
return{people,events,promises,drafts:[],suggestions:[{id:'s_maya',personId:'p_maya',kind:'stale',title:'Morrow Studio has gone quiet',rationale:'47 days since your last conversation, past your monthly cadence.',status:'pending',createdAt:ago(0)}]}}
