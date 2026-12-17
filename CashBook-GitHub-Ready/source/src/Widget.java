package com.ashikur.amarkhata;
import android.app.PendingIntent; import android.appwidget.*; import android.content.*; import android.widget.RemoteViews;
public class Widget extends AppWidgetProvider {
 public void onUpdate(Context c, AppWidgetManager m, int[] ids){
  RemoteViews v=new RemoteViews(c.getPackageName(),R.layout.widget);
  v.setTextViewText(R.id.bal,c.getSharedPreferences("a",0).getString("bal","৳ ০"));
  v.setOnClickPendingIntent(R.id.root,PendingIntent.getActivity(c,0,new Intent(c,Main.class),67108864));
  m.updateAppWidget(ids,v);
 }
}
