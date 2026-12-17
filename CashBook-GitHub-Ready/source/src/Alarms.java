package com.ashikur.amarkhata;
import android.app.*; import android.content.*; import android.os.Build; import org.json.*; import java.util.Calendar;
public class Alarms extends BroadcastReceiver {
 public void onReceive(Context c, Intent i){
  String title=i.getStringExtra("title");
  if(title!=null) show(c,i.getIntExtra("id",0),title);
  schedule(c);
 }
 static PendingIntent pi(Context c,int id,String title){
  Intent i=new Intent(c,Alarms.class); if(title!=null){i.putExtra("title",title);i.putExtra("id",id);}
  return PendingIntent.getBroadcast(c,id,i,PendingIntent.FLAG_UPDATE_CURRENT|67108864);
 }
 static void schedule(Context c){
  AlarmManager am=(AlarmManager)c.getSystemService(Context.ALARM_SERVICE);
  SharedPreferences p=c.getSharedPreferences("a",0);
  try{
   for(String old:p.getString("ids","").split(",")) if(old.length()>0) am.cancel(pi(c,Integer.parseInt(old),null));
   JSONArray l=new JSONArray(p.getString("list","[]")); String ids="";
   for(int n=0;n<l.length();n++){
    JSONObject o=l.getJSONObject(n); Calendar t=Calendar.getInstance(); t.setTimeInMillis(o.getLong("at"));
    String r=o.optString("repeat","once"); long now=System.currentTimeMillis();
    for(int k=1;t.getTimeInMillis()<=now && !r.equals("once");k++){
     t.setTimeInMillis(o.getLong("at"));
     if(r.equals("daily")) t.add(Calendar.DATE,k); else if(r.equals("weekly")) t.add(Calendar.DATE,7*k); else t.add(Calendar.MONTH,k);
    }
    if(t.getTimeInMillis()<=now) continue;
    int id=o.getString("id").hashCode(); PendingIntent x=pi(c,id,o.getString("title")); ids+=id+",";
    try{am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP,t.getTimeInMillis(),x);}
    catch(SecurityException e){am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP,t.getTimeInMillis(),x);}
   }
   p.edit().putString("ids",ids).apply();
  }catch(Exception e){}
 }
 static void show(Context c,int id,String title){
  NotificationManager m=(NotificationManager)c.getSystemService(Context.NOTIFICATION_SERVICE);
  Notification.Builder b=new Notification.Builder(c).setSmallIcon(android.R.drawable.ic_lock_idle_alarm).setContentTitle("ক্যাশবুক রিমাইন্ডার").setContentText(title).setAutoCancel(true)
   .setDefaults(Notification.DEFAULT_ALL).setContentIntent(PendingIntent.getActivity(c,0,new Intent(c,Main.class),67108864));
  if(Build.VERSION.SDK_INT>=26) try{
   Class<?> k=Class.forName("android.app.NotificationChannel");
   Object ch=k.getConstructor(String.class,CharSequence.class,int.class).newInstance("r","রিমাইন্ডার",4);
   NotificationManager.class.getMethod("createNotificationChannel",k).invoke(m,ch);
   Notification.Builder.class.getMethod("setChannelId",String.class).invoke(b,"r");
  }catch(Exception e){}
  m.notify(id,b.build());
 }
}
