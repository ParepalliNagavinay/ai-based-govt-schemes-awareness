import {configureClient,startApp} from '../../src/app.js';
configureClient({request:async (path,options)=>{
 if(path==='/contact'){window.lastContact=JSON.parse(options.body);return {message:'Your message was sent successfully.'}}
 return path==='/stats'?{total:0,states:{},categories:0}:[];
}});
startApp();
