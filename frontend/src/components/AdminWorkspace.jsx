import React, {useCallback, useEffect, useRef, useState} from 'react';
import {Link, Navigate, useLocation} from 'react-router-dom';
import {Activity, BarChart3, Bell, BookOpen, ChevronLeft, ClipboardList, FileClock, Image,
  LayoutDashboard, LogOut, MapPin, Menu, Settings, Shield, ShieldCheck, Users, UserRound,
  Landmark, RefreshCw} from 'lucide-react';
import {useAuth} from '../context/AuthContext.jsx';
import {supabase, getAccessToken} from '../lib/supabaseClient.js';
import {mountSchemeSheetImport} from '../lib/schemeSheetImport.js';
import {apiUrl} from '../lib/apiConfig.js';
import CategoryIconUpload from './CategoryIconUpload.jsx';

const permissions = ['schemes.read','schemes.write','users.read','analytics.read','applications.read','settings.read'];
const nav = [
  ['','Overview',LayoutDashboard], ['approvals','Admin Approvals',ClipboardList],
  ['administrators','Manage Administrators',ShieldCheck], ['users','Manage Users',Users],
  ['schemes','Manage Schemes',BookOpen], ['andhra-pradesh','Andhra Pradesh Schemes',MapPin],
  ['telangana','Telangana Schemes',MapPin], ['manage-schemes','Scheme Images',Image],
  ['category-icons','Category Icons',Image],
  ['applications','Applications',FileClock], ['analytics','Analytics',BarChart3],
  ['notifications','Notifications',Bell], ['settings','Settings',Settings],
  ['profile','Admin Profile',UserRound], ['audit','Audit Logs',Activity]
];
const navGroups = {
  '':'Workspace', approvals:'People & access', schemes:'Scheme management',
  applications:'Operations', profile:'Account'
};
const sectionDescriptions = {
  '':'Monitor SchemeSaathi activity, registrations and scheme coverage.',
  dashboard:'Monitor SchemeSaathi activity, registrations and scheme coverage.',
  approvals:'Review incoming administrator access requests.',
  administrators:'Manage approved administrators and their access.',
  users:'Browse registered SchemeSaathi users.',
  schemes:'Browse and manage the government scheme directory.',
  'andhra-pradesh':'Browse and manage schemes for Andhra Pradesh.',
  telangana:'Browse and manage schemes for Telangana.',
  'manage-schemes':'Review and manage the artwork shown on scheme cards.',
  'category-icons':'Upload and verify category artwork.',
  applications:'Review applications tracked by citizens.',
  analytics:'Explore registration trends and scheme coverage.',
  reports:'Review workspace activity and scheme distribution.',
  notifications:'Review recent administrator notifications.',
  audit:'Review recorded administrative activity.',
  settings:'Manage your administrator profile.',
  profile:'Review your administrator account details.'
};
const date = value => value ? new Date(value).toLocaleDateString(undefined,{year:'numeric',month:'short',day:'numeric'}) : '—';
const statusLabel = s => ({pending:'Pending Approval',approved:'Approved',rejected:'Rejected',
  suspended:'Suspended',revoked:'Revoked'}[s] || 'No request');
async function rpc(name, args={}) {
  if (!supabase) throw new Error('Supabase is not configured.');
  const {data,error} = await supabase.rpc(name,args);
  if (error) throw new Error(error.message || 'Unable to load administrator data.');
  return data;
}
function can(access, permission) {
  return access?.status === 'approved' && (access.level === 'super_admin' || access.permissions?.includes(permission));
}
function IconButton({children, ...props}) { return <button type="button" className="adm-button" {...props}>{children}</button>; }
function Notice({children, error=false}) { return <div role={error?'alert':'status'} className={'adm-notice'+(error?' error':'')}>{children}</div>; }
function Panel({title,children}) { return <section className="adm-panel"><h2>{title}</h2>{children}</section>; }
function Badge({status}) { return <span className={'adm-badge '+status}>{statusLabel(status)}</span>; }
function ListRow({icon:Icon,title,subtitle,children}) {
  return <div className="adm-list-row"><span className="adm-list-icon" aria-hidden="true"><Icon size={19}/></span>
    <div className="adm-list-copy"><strong>{title}</strong>{subtitle&&<span>{subtitle}</span>}</div>
    {children&&<div className="adm-list-actions">{children}</div>}</div>;
}
function Dialog({title,close,children}) {
  const ref=useRef(null);
  useEffect(()=>{const d=ref.current; d.showModal(); return ()=>d.close();},[]);
  return <dialog className="adm-dialog" ref={ref} onCancel={close}>
    <div className="adm-dialog-head"><h2>{title}</h2><button type="button" onClick={close} aria-label="Close">×</button></div>
    {children}
  </dialog>;
}
export function AdminStatus() {
  const {adminAccess,adminServiceError,refreshProfile,logout,isAdmin} = useAuth();
  const [busy,setBusy]=useState(false), [error,setError]=useState('');
  if (isAdmin) return <Navigate to="/admin" replace/>;
  async function refresh(){setBusy(true);setError('');try{await refreshProfile();}catch(e){setError(e.message)}finally{setBusy(false)}}
  async function request(){setBusy(true);setError('');try{await rpc('request_admin_access');await refreshProfile()}
    catch(e){setError(e.message)}finally{setBusy(false)}}
  const state=adminAccess?.status;
  return <main className="adm-status"><section className="adm-panel">
    <div className="adm-status-icon"><ShieldCheck size={38}/></div>
    <p className="adm-eyebrow">Administrator access</p>
    <h1>{adminServiceError?(adminServiceError.includes('setup')?'Admin setup required':'Admin service unavailable'):statusLabel(state)}</h1>
    <p>{adminServiceError?adminServiceError:state==='pending'?'Your administrator access request has been submitted successfully. Our authorized administrator will review your request.':
      state==='rejected'?'Your administrator access request was rejected.':
      state==='suspended'||state==='revoked'?'Your administrative access is currently unavailable. Contact the project administrator.':
      'No administrator request was found. Contact the project administrator.'}</p>
    {adminAccess?.requested_at && <p>Registration date · {date(adminAccess.requested_at)}</p>}
    {adminAccess?.rejection_reason && <p>Reason · {adminAccess.rejection_reason}</p>}
    {adminServiceError?<p>After applying the migration, select Refresh status. If it was already applied, run <code>NOTIFY pgrst, 'reload schema';</code> in the SQL Editor.</p>:
      <p>Contact your SchemeSaathi administrator for assistance.</p>}
    {error&&<Notice error>{error}</Notice>}
    <div className="adm-actions"><IconButton onClick={refresh} disabled={busy}><RefreshCw size={16}/> {busy?'Refreshing…':'Refresh status'}</IconButton>
      {!state&&!adminServiceError&&<IconButton onClick={request} disabled={busy}>Request admin access</IconButton>}
      <IconButton onClick={logout}><LogOut size={16}/> Logout</IconButton><Link to="/home">Citizen home</Link></div>
  </section></main>;
}
function useResource(loader, key) {
  const [state,setState]=useState({loading:true,data:null,error:''});
  const [revision,setRevision]=useState(0);
  useEffect(()=>{
    let active=true;
    setState({loading:true,data:null,error:''});
    Promise.resolve().then(loader).then(data=>{if(active)setState({loading:false,data,error:''})})
      .catch(e=>{if(active)setState({loading:false,data:null,error:e.message})});
    return ()=>{active=false};
  },[key,revision]); // loader is keyed by the supplied resource name
  return {...state,reload:()=>setRevision(n=>n+1)};
}
function Resource({resource,children}) {
  if(resource.loading) return <div className="adm-skeleton" role="status">Loading…</div>;
  if(resource.error) return <Notice error>{resource.error} <button onClick={resource.reload}>Retry</button></Notice>;
  return children(resource.data);
}
function Chart({title,items=[],labelKey}) {
  const max=Math.max(1,...items.map(x=>Number(x.count)));
  return <Panel title={title}>{items.length?<div className="adm-chart">{items.map((x,i)=>
    <div className="adm-bar-row" key={i}><span>{x[labelKey]}</span><div><i style={{width:(Number(x.count)/max*100)+'%'}}/></div><b>{x.count}</b></div>)}</div>:<p>No data available.</p>}</Panel>;
}
function Directory({rows,mode,access,onAction}) {
  const [search,setSearch]=useState(''),[filter,setFilter]=useState('all'),[sort,setSort]=useState('new'),[page,setPage]=useState(0);
  const [dialog,setDialog]=useState(null),[reason,setReason]=useState(''),[selected,setSelected]=useState([]);
  const [busy,setBusy]=useState(false),[error,setError]=useState('');
  let list=(rows||[]).filter(r=>mode==='approvals'?['pending','approved','rejected'].includes(r.status):['approved','suspended','revoked'].includes(r.status));
  if(filter!=='all') list=list.filter(r=>r.status===filter);
  list=list.filter(r=>[r.full_name,r.email].some(v=>(v||'').toLowerCase().includes(search.toLowerCase())));
  list.sort((a,b)=>(sort==='new'?-1:1)*(new Date(a.requested_at)-new Date(b.requested_at)));
  function open(row,action){setReason('');setError('');setSelected(action==='approve'?['schemes.read','analytics.read','users.read']:(row.permissions||[]));setDialog({row,action})}
  async function confirm(){
    setBusy(true);setError('');
    try{await onAction(dialog.row.user_id,dialog.action,reason,selected);setDialog(null)}
    catch(e){setError(e.message)}finally{setBusy(false)}
  }
  const pages=Math.ceil(list.length/10);
  return <>
    <div className="adm-filters"><input aria-label="Search applicants" placeholder="Search name or email" value={search} onChange={e=>{setSearch(e.target.value);setPage(0)}}/>
      <select aria-label="Filter status" value={filter} onChange={e=>{setFilter(e.target.value);setPage(0)}}><option value="all">All statuses</option>
        {(mode==='approvals'?['pending','approved','rejected']:['approved','suspended','revoked']).map(s=><option key={s} value={s}>{statusLabel(s)}</option>)}</select>
      <select aria-label="Sort registration date" value={sort} onChange={e=>setSort(e.target.value)}><option value="new">Newest first</option><option value="old">Oldest first</option></select></div>
    {!list.length?<p>No matching records.</p>:<div className="adm-table-wrap"><table className="adm-table"><thead><tr><th>Applicant</th><th>Role</th><th>Registered</th><th>Status</th><th>Actions</th></tr></thead>
      <tbody>{list.slice(page*10,page*10+10).map(r=><tr key={r.user_id}>
        <td data-label="Applicant"><strong>{r.full_name||'Unnamed account'}</strong><small>{r.email}</small></td>
        <td data-label="Role">{r.level==='super_admin'?'Super Admin':'Admin'}</td>
        <td data-label="Registered">{date(r.registered_at||r.requested_at)}</td><td data-label="Status"><Badge status={r.status}/></td>
        <td data-label="Actions"><div className="adm-actions"><IconButton onClick={()=>open(r,'view')}>Details</IconButton>
          {r.status==='pending'&&<><IconButton onClick={()=>open(r,'approve')}>Approve</IconButton><IconButton onClick={()=>open(r,'reject')}>Reject</IconButton></>}
          {mode==='admins'&&r.user_id!==access.user_id&&<>
            {r.status==='approved'&&<><IconButton onClick={()=>open(r,'suspend')}>Suspend</IconButton>
              {r.level==='admin'&&<><IconButton onClick={()=>open(r,'permissions')}>Permissions</IconButton>
                <IconButton onClick={()=>open(r,'promote')}>Promote</IconButton></>}
              {r.level==='super_admin'&&<IconButton onClick={()=>open(r,'demote')}>Demote</IconButton>}</>}
            {r.status==='suspended'&&<IconButton onClick={()=>open(r,'reactivate')}>Reactivate</IconButton>}
            {['approved','suspended'].includes(r.status)&&<IconButton onClick={()=>open(r,'revoke')}>Revoke</IconButton>}
          </>}</div></td></tr>)}</tbody></table></div>}
    {pages>1&&<div className="adm-actions"><IconButton disabled={!page} onClick={()=>setPage(page-1)}>Previous</IconButton>
      <span>{page+1} / {pages}</span><IconButton disabled={page+1>=pages} onClick={()=>setPage(page+1)}>Next</IconButton></div>}
    {dialog&&<Dialog title={dialog.action==='view'?'Applicant details':dialog.action[0].toUpperCase()+dialog.action.slice(1)+' administrator'} close={()=>!busy&&setDialog(null)}>
      <p><strong>{dialog.row.full_name||'Unnamed account'}</strong><br/>{dialog.row.email}</p>
      <p><Badge status={dialog.row.status}/> · {date(dialog.row.requested_at)}</p>
      {dialog.action==='view'?<><p>Approved {date(dialog.row.approved_at)} · Approver {dialog.row.approved_by||'—'}</p>
        <p>Last login · {date(dialog.row.last_login)}</p><p>Permissions · {(dialog.row.permissions||[]).join(', ')||'—'}</p></>:
        <><p>Confirm this change to administrator access.</p>
          {dialog.action==='reject'&&<label>Rejection reason<textarea maxLength={1000} value={reason} onChange={e=>setReason(e.target.value)}/></label>}
          {['approve','permissions'].includes(dialog.action)&&<fieldset><legend>Permissions</legend>{permissions.map(p=><label className="adm-check" key={p}>
            <input type="checkbox" checked={selected.includes(p)} onChange={e=>setSelected(e.target.checked?[...selected,p]:selected.filter(x=>x!==p))}/>{p}</label>)}</fieldset>}
          {error&&<Notice error>{error}</Notice>}
          <div className="adm-actions"><IconButton onClick={()=>setDialog(null)} disabled={busy}>Cancel</IconButton>
            <IconButton onClick={confirm} disabled={busy}>{busy?'Saving…':'Confirm'}</IconButton></div></>}
    </Dialog>}
  </>;
}
async function schemes() {
  const token=await getAccessToken();
  const items=[];
  for(let page=1;;page++){
    const response=await fetch(apiUrl('/schemes?limit=100&page='+page),{headers:{Authorization:'Bearer '+token}});
    if(!response.ok) throw new Error('Unable to load schemes.');
    const result=await response.json(); items.push(...result.items);
    if(items.length>=result.total||!result.items.length)return items;
  }
}
async function editScheme(id, body) {
  const token=await getAccessToken();
  const response=await fetch(apiUrl('/admin/schemes/'+id),{method:'PATCH',
    headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(body)});
  if(!response.ok) {
    const result=await response.json().catch(()=>({}));
    throw new Error(typeof result.detail==='string'?result.detail:'Unable to update scheme.');
  }
  return response.json();
}
function SchemeDirectory({rows,state,editable,onSaved}) {
  const [search,setSearch]=useState(''),[editing,setEditing]=useState(null);
  const [error,setError]=useState(''),[busy,setBusy]=useState(false);
  async function save(e) {
    e.preventDefault();setBusy(true);setError('');
    try {await editScheme(editing.id,{name:editing.name,status:editing.status,description:editing.description});
      setEditing(null);onSaved();}
    catch(e){setError(e.message)}finally{setBusy(false)}
  }
  const filtered=rows.filter(r=>(!state||r.state===state)&&r.name.toLowerCase().includes(search.toLowerCase()));
  return <>
    <div className="adm-filters"><input placeholder="Search schemes" aria-label="Search schemes" value={search} onChange={e=>setSearch(e.target.value)}/></div>
    {filtered.length?<div className="adm-list">{filtered.map(r=><ListRow key={r.id} icon={BookOpen} title={r.name}
      subtitle={r.state+' · '+r.category+' · '+r.status}>
      {editable&&<IconButton onClick={()=>{setEditing({...r});setError('')}}>Edit</IconButton>}</ListRow>)}</div>:<p className="adm-empty">No matching schemes.</p>}
    {editing&&<Dialog title="Edit scheme" close={()=>!busy&&setEditing(null)}><form className="adm-edit-form" onSubmit={save}>
      <label>Name<input required maxLength={300} value={editing.name} onChange={e=>setEditing({...editing,name:e.target.value})}/></label>
      <label>Status<select value={editing.status} onChange={e=>setEditing({...editing,status:e.target.value})}>
        {['Active / Current','Legacy / Historical','Announced','Proposed / Commitment','Needs Verification','Retired'].map(s=><option key={s}>{s}</option>)}</select></label>
      <label>Description<textarea required maxLength={10000} value={editing.description||''} onChange={e=>setEditing({...editing,description:e.target.value})}/></label>
      {error&&<Notice error>{error}</Notice>}<button className="adm-button" disabled={busy}>{busy?'Saving…':'Save changes'}</button>
    </form></Dialog>}
  </>;
}
function ProfileEditor({profile,editable,refresh,onSaved}) {
  const [name,setName]=useState(profile?.full_name||''),[error,setError]=useState(''),[busy,setBusy]=useState(false);
  async function save(e){e.preventDefault();setBusy(true);setError('');
    try{await rpc('update_my_admin_profile',{new_full_name:name.trim()});await refresh();onSaved()}
    catch(e){setError(e.message)}finally{setBusy(false)}}
  return editable?<form className="adm-edit-form" onSubmit={save}><label>Full name
    <input required maxLength={120} value={name} onChange={e=>setName(e.target.value)}/></label>
    {error&&<Notice error>{error}</Notice>}<button className="adm-button" disabled={busy}>Save name</button></form>:null;
}
async function imageRequest(id, method, blob) {
  const token=await getAccessToken();
  const response=await fetch(apiUrl('/admin/schemes/'+id+'/image'),{method,
    headers:{Authorization:'Bearer '+token,...(blob?{'Content-Type':blob.type}:{})},body:blob||undefined});
  const result=await response.json().catch(()=>({}));
  if(!response.ok) throw new Error(result.detail||'Image operation failed.');
  return result;
}
function SchemeImages({rows,onSaved}) {
  const [id,setId]=useState(''),[file,setFile]=useState(null),[preview,setPreview]=useState('');
  const [message,setMessage]=useState(''),[error,setError]=useState(''),[busy,setBusy]=useState(false);
  const sheet=useRef(null);
  const record=rows.find(r=>String(r.id)===id);
  useEffect(()=>{if(!file){setPreview('');return}const url=URL.createObjectURL(file);setPreview(url);
    return()=>URL.revokeObjectURL(url)},[file]);
  useEffect(()=>{
    if(sheet.current) mountSchemeSheetImport(sheet.current,rows,async(id,blob)=>{
      await imageRequest(id,'PUT',blob);setMessage('Scheme image uploaded.');
    });
  },[rows]);
  async function save(method) {
    if(!id||(method==='PUT'&&!file))return;
    if(method==='DELETE'&&!window.confirm('Remove this scheme image?'))return;
    if(file&&method==='PUT'&&(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>2*1024*1024)){
      setError('Choose a PNG, JPEG or WebP file up to 2 MB.');return;
    }
    setBusy(true);setError('');setMessage('');
    try{const result=await imageRequest(id,method,method==='PUT'?file:null);
      setMessage(result.warning||(method==='PUT'?'Image saved.':'Image removed.'));setFile(null);onSaved();}
    catch(e){setError(e.message)}finally{setBusy(false)}
  }
  return <>
    <Panel title="Scheme image manager"><div className="adm-edit-form">
      <label>Scheme<select value={id} onChange={e=>{setId(e.target.value);setFile(null);setError('')}}><option value="">Select scheme</option>
        {rows.map(r=><option key={r.id} value={r.id}>{r.state} · {r.name}</option>)}</select></label>
      <label>Image file<input type="file" accept="image/png,image/jpeg,image/webp" onChange={e=>setFile(e.target.files?.[0]||null)}/></label>
      {(preview||record?.image_url)&&<img className="adm-image-preview" src={preview||record.image_url} alt="Scheme preview"/>}
      <div className="adm-actions"><IconButton disabled={busy||!id||!file} onClick={()=>save('PUT')}>Save image</IconButton>
        <IconButton disabled={busy||!record?.image_url} onClick={()=>save('DELETE')}>Remove image</IconButton></div>
      {error&&<Notice error>{error}</Notice>}{message&&<Notice>{message}</Notice>}
    </div></Panel>
    <section className="adm-panel" ref={sheet}/>
  </>;
}
export default function AdminWorkspace() {
  const {user,profile,adminAccess,logout,refreshProfile}=useAuth();
  const {pathname}=useLocation(), section=pathname.split('/')[2]||'';
  const [drawer,setDrawer]=useState(false),[collapsed,setCollapsed]=useState(false),[toast,setToast]=useState('');
  const allowed=key=>can(adminAccess,key);
  const superAdmin=adminAccess?.level==='super_admin';
  const overview=useResource(()=>allowed('analytics.read')?rpc('admin_overview'):Promise.resolve(null),'overview');
  const directory=useResource(()=>superAdmin?rpc('admin_directory'):Promise.resolve([]),'directory');
  const users=useResource(()=>allowed('users.read')?rpc('admin_users_directory'):Promise.resolve([]),'users');
  const notices=useResource(()=>rpc('my_admin_notifications',{mark_read:false}),'notifications');
  const audit=useResource(()=>superAdmin?rpc('admin_activity'):Promise.resolve([]),'audit');
  const applications=useResource(()=>allowed('applications.read')?rpc('admin_application_list'):Promise.resolve([]),'applications');
  const schemeData=useResource(()=>allowed('schemes.read')||allowed('schemes.write')||allowed('applications.read')||allowed('analytics.read')?schemes():Promise.resolve([]),'schemes');
  const unread=(notices.data||[]).filter(n=>!n.read_at).length;
  const pending=(directory.data||[]).filter(a=>a.status==='pending').length;
  const title=nav.find(([key])=>key===section)?.[1]||'Overview';
  const action=useCallback(async(id,act,reason,selected)=>{
    await rpc('admin_change_access',{target:id,action:act,reason:reason||null,
      assigned_permissions:['approve','permissions'].includes(act)?selected:null});
    setToast('Administrator access updated.'); directory.reload(); overview.reload(); notices.reload(); audit.reload();
  },[directory.reload,overview.reload,notices.reload,audit.reload]);
  useEffect(()=>{setDrawer(false)},[pathname]);
  useEffect(()=>{if(!toast)return;const t=setTimeout(()=>setToast(''),4000);return()=>clearTimeout(t)},[toast]);
  let content;
  if(!section||section==='dashboard'||section==='analytics'||section==='reports') {
    content=!allowed('analytics.read')?<Notice error>Analytics permission required.</Notice>:
      <Resource resource={overview}>{data=>data&&<>
        <div className="adm-stats">{[['Registered users',data.users,Users],['Administrators',data.admins,Shield],
          ['Pending requests',data.pending,ClipboardList],['Approved admins',data.approved,ShieldCheck],
          ['Rejected requests',data.rejected,FileClock]].map(([label,value,Icon])=>
          <div className="adm-stat" key={label}><Icon size={22}/><strong>{value}</strong><span>{label}</span></div>)}
          {(schemeData.data||[]).length>0&&[['Total schemes',schemeData.data.length],
            ['Andhra Pradesh',schemeData.data.filter(s=>s.state==='Andhra Pradesh').length],
            ['Telangana',schemeData.data.filter(s=>s.state==='Telangana').length]].map(([l,n])=><div className="adm-stat" key={l}><BookOpen size={22}/><strong>{n}</strong><span>{l}</span></div>)}</div>
        <div className="adm-chart-grid"><Chart title="Registrations · last 30 days" items={data.registrations} labelKey="day"/>
          <Chart title="Admin requests" items={data.requests} labelKey="status"/>
          <Resource resource={schemeData}>{rows=><Chart title="State distribution" items={['Andhra Pradesh','Telangana'].map(state=>({state,count:rows.filter(s=>s.state===state).length}))} labelKey="state"/>}</Resource></div>
      </>}</Resource>;
  } else if(section==='approvals'||section==='administrators') {
    content=!superAdmin?<Notice error>Super Admin permission required.</Notice>:<Panel title={section==='approvals'?'Admin Access Requests':'Approved administrators'}>
      {section==='approvals'&&<p>{pending} pending requests</p>}
      <Resource resource={directory}>{rows=><Directory rows={rows} mode={section==='approvals'?'approvals':'admins'} access={adminAccess} onAction={action}/>}</Resource>
    </Panel>;
  } else if(section==='users') {
    content=!allowed('users.read')?<Notice error>User directory permission required.</Notice>:<Panel title="Registered users">
      <Resource resource={users}>{rows=>rows.length?<div className="adm-list">{rows.map(r=><ListRow key={r.id} icon={UserRound} title={r.full_name||r.email} subtitle={r.email+' · '+date(r.created_at)}/>)}</div>:<p className="adm-empty">No users found.</p>}</Resource></Panel>;
  } else if(['schemes','andhra-pradesh','telangana'].includes(section)) {
    const state=section==='andhra-pradesh'?'Andhra Pradesh':section==='telangana'?'Telangana':null;
    content=<Panel title="Scheme directory"><Resource resource={schemeData}>{rows=><>
      <SchemeDirectory rows={rows} state={state} editable={allowed('schemes.write')}
        onSaved={()=>{schemeData.reload();setToast('Scheme updated.')}}/>
      {allowed('schemes.write')&&<Link to="/admin/manage-schemes">Manage scheme images</Link>}</>}</Resource></Panel>;
  } else if(section==='notifications') {
    content=<Panel title="Notifications"><Resource resource={notices}>{rows=><>
      <IconButton onClick={async()=>{try{await rpc('my_admin_notifications',{mark_read:true});notices.reload()}catch(e){setToast(e.message)}}}>Mark all as read</IconButton>
      {rows.length?<div className="adm-list">{rows.map(n=><ListRow key={n.id} icon={Bell} title={n.message} subtitle={date(n.created_at)+(!n.read_at?' · Unread':'')}/>)}</div>:<p className="adm-empty">No notifications.</p>}</>}</Resource></Panel>;
  } else if(section==='audit') {
    content=!superAdmin?<Notice error>Super Admin permission required.</Notice>:<Panel title="Administrative audit log">
      <Resource resource={audit}>{rows=>rows.length?<div className="adm-list">{rows.map(r=><div key={r.id}><strong>{r.action} · {date(r.created_at)}</strong>
        <span>Actor {r.actor_id||'Project owner'} · Target {r.target_id}</span><details><summary>Changes</summary><pre>{JSON.stringify({previous:r.previous_state,next:r.new_state},null,2)}</pre></details></div>)}</div>:<p>No activity.</p>}</Resource></Panel>;
  } else if(section==='profile'||section==='settings') {
    content=<Panel title="Administrator profile"><p>{profile?.full_name||user?.email}</p><p>{user?.email}</p>
      <p>{superAdmin?'Super Admin':'Admin'} · <Badge status={adminAccess.status}/></p>
      <p>Registered {date(user?.created_at)} · Approved {date(adminAccess.approved_at)}</p>
      <p>Permissions · {superAdmin?'All management permissions':(adminAccess.permissions||[]).join(', ')}</p>
      <ProfileEditor profile={profile} editable={allowed('settings.read')} refresh={refreshProfile}
        onSaved={()=>setToast('Profile updated.')}/></Panel>;
  } else if(section==='applications') {
    content=!allowed('applications.read')?<Notice error>Application access required.</Notice>:<Panel title="Self-reported applications">
      <p>Citizens record applications after using official portals. These records do not confirm government approval.</p>
      <Resource resource={applications}>{rows=>rows.length?<div className="adm-list">{rows.map(r=><div key={r.user_id+':'+r.scheme_id}>
        <strong>{schemeData.data?.find(s=>s.id===r.scheme_id)?.name||'Scheme '+r.scheme_id}</strong>
        <span>{r.email} · {date(r.tracked_at)}</span></div>)}</div>:<p>No applications tracked yet.</p>}</Resource></Panel>;
  } else if(section==='category-icons') {
    content=!allowed('schemes.write')?<Notice error>Scheme editing permission required.</Notice>:<CategoryIconUpload/>;
  } else if(section==='manage-schemes') {
    content=!allowed('schemes.write')?<Notice error>Scheme editing permission required.</Notice>:
      <Resource resource={schemeData}>{rows=><SchemeImages rows={rows} onSaved={schemeData.reload}/>}</Resource>;
  }
  return <div className={'adm-shell'+(collapsed?' collapsed':'')+(drawer?' drawer-open':'')}>
    <button className="adm-scrim" aria-label="Close navigation" onClick={()=>setDrawer(false)}/>
    <aside className="adm-sidebar"><Link className="adm-brand" to="/admin"><span className="adm-brand-mark"><Landmark/></span> <span>SchemeSaathi</span></Link>
      <p className="adm-sidebar-caption">Administration console</p><nav>{nav.map(([key,label,Icon])=>{
        if((['approvals','administrators','audit'].includes(key)&&!superAdmin))return null;
        const target=key==='manage-schemes'?'/admin/manage-schemes':'/admin'+(key?'/'+key:'');
        return <React.Fragment key={key}>{(navGroups[key]||(!superAdmin&&key==='users'?'People & access':''))&&
          <div className="adm-nav-label">{navGroups[key]||'People & access'}</div>}
          <Link to={target} title={label} className={section===key?'active':''} aria-current={section===key?'page':undefined}><Icon size={19}/><span>{label}</span>
          {key==='approvals'&&pending>0&&<b>{pending}</b>}</Link></React.Fragment>;
      })}</nav><Link className="adm-back" to="/home"><ChevronLeft size={18}/> Citizen home</Link></aside>
    <div className="adm-main"><header className="adm-header"><IconButton onClick={()=>window.innerWidth<=900?setDrawer(!drawer):setCollapsed(!collapsed)} aria-label="Toggle navigation"><Menu size={20}/></IconButton>
      <span className="adm-header-title">Admin workspace</span><div className="adm-header-end"><Link to="/admin/notifications" aria-label="Notifications"><Bell size={20}/>{unread>0&&<b>{unread}</b>}</Link>
      <Link to="/admin/profile">{profile?.full_name||user?.email}</Link><IconButton onClick={logout}><LogOut size={16}/> Logout</IconButton>
      <Link className="admin-navbar-profile" to="/profile"><UserRound size={17}/> Profile</Link></div></header>
      <main className="adm-content"><div className={'adm-page-heading'+(!section||section==='dashboard'?' overview':'')}>
        <div className="adm-heading-art" aria-hidden="true"/>
        <div className="adm-heading-copy"><p className="adm-eyebrow"><i/> SchemeSaathi administration</p>
          <h1>{title}</h1><p className="adm-heading-description">{sectionDescriptions[section]||'Manage your SchemeSaathi workspace.'}</p></div>
        <div className="adm-heading-icon" aria-hidden="true">{React.createElement(nav.find(([key])=>key===section)?.[2]||LayoutDashboard,{size:28})}</div>
      </div>
        {toast&&<Notice>{toast}</Notice>}{content}</main></div>
  </div>;
}
