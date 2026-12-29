/// <reference lib="webworker" />
import {calculateCalendarRow409,type CalendarRequest409,type CalendarResponse409} from './sky-calendar-409';
addEventListener('message',({data}:MessageEvent<CalendarRequest409>)=>{
  for(const query of data.queries){
    try{const response:CalendarResponse409={row:calculateCalendarRow409(data.input,query)};postMessage(response);}
    catch{const response:CalendarResponse409={row:{...query,prediction:{day:null,status:'UNRESOLVED',message:'No resuelto: geometría orbital insuficiente.',examinedDays:0,samples:0,stepDays:null}}};postMessage(response);}
  }
  const response:CalendarResponse409={done:true};postMessage(response);
});
