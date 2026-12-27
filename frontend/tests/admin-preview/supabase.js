const requests=[{user_id:'applicant',full_name:'Test Applicant',email:'applicant@example.test',
  status:'pending',level:'admin',requested_at:'2026-01-01T00:00:00Z',permissions:[]},
  {user_id:'second',full_name:'Second Applicant',email:'second@example.test',status:'pending',level:'admin',
    requested_at:'2026-01-02T00:00:00Z',permissions:[]}];
export const supabase={rpc:async(name,args)=>{
  if(name==='admin_change_access'){
    const target=requests.find(r=>r.user_id===args.target);
    if(args.action==='promote')target.level='super_admin';
    if(args.action==='demote')target.level='admin';
    target.status={approve:'approved',reject:'rejected',suspend:'suspended',reactivate:'approved',revoke:'revoked'}[args.action]||target.status;
    return {data:target};
  }
  const data={admin_directory:requests,admin_overview:{users:2,admins:1,pending:1,approved:1,rejected:0,registrations:[],requests:[]},
    my_admin_notifications:[],admin_activity:[],admin_users_directory:[],admin_application_list:[]}[name];
  return {data,error:data===undefined?{message:'Unexpected RPC'}:null};
}};
export async function getAccessToken(){return 'test-token'}
