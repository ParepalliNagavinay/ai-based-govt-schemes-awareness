export function useAuth() {
  return {user:{id:'owner',email:'owner@example.test'},profile:{full_name:'Test Owner'},
    adminAccess:{user_id:'owner',status:'approved',level:'super_admin',permissions:[]},
    logout:()=>{},refreshProfile:async()=>{}};
}
