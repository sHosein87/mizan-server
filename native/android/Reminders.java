package dev.enzonic.mizanapp;
import android.app.*;
import android.content.*;
import android.os.Build;
import android.provider.Settings;
import android.net.Uri;
import java.time.*;
import java.util.*;
import org.json.*;

public final class Reminders extends BroadcastReceiver {
    static final String ALARM="dev.enzonic.mizanapp.ALARM", SNOOZE="dev.enzonic.mizanapp.SNOOZE";
    static final int FLAGS=PendingIntent.FLAG_IMMUTABLE|PendingIntent.FLAG_UPDATE_CURRENT;
    static SharedPreferences prefs(Context c){return c.getSharedPreferences("local-reminders",Context.MODE_PRIVATE);}
    static NotificationManager nm(Context c){return c.getSystemService(NotificationManager.class);}
    static AlarmManager alarms(Context c){return c.getSystemService(AlarmManager.class);}
    static boolean exact(Context c){return Build.VERSION.SDK_INT<31 || alarms(c).canScheduleExactAlarms();}
    static void channels(Context c){
        String[] names={"ثبت روزانه","اذان","تأخیر نماز"};
        for(int i=0;i<3;i++){
            NotificationChannel channel=new NotificationChannel(Planner.CHANNELS[i],names[i],NotificationManager.IMPORTANCE_HIGH);
            channel.enableVibration(true);
            nm(c).createNotificationChannel(channel);
        }
    }
    static Planner decode(String json) throws JSONException {
        JSONObject o=new JSONObject(json);
        Planner p=new Planner();
        p.adhan=o.optBoolean("adhan");
        p.asrDelay=Planner.delay(o.optInt("asrDelay",-1));
        p.ishaDelay=Planner.delay(o.optInt("ishaDelay",-1));
        int late=o.optInt("late");
        if(late==30||late==60||late==90) p.late=late;
        p.lat=o.optDouble("lat",Double.NaN);p.lng=o.optDouble("lng",Double.NaN);
        p.dayStart=Math.max(0,Math.min(5,o.optInt("dayStart")));
        p.hasItems=o.optBoolean("hasItems");
        JSONArray times=o.optJSONArray("times"),days=o.optJSONArray("days");
        if(times!=null) for(int i=0;i<Math.min(3,times.length());i++){
            String t=times.optString(i);
            if(t.matches("([01][0-9]|2[0-3]):[0-5][0-9]")) p.daily.add(LocalTime.parse(t));
        }
        if(days!=null) for(int i=0;i<Math.min(4,days.length());i++){
            JSONObject day=days.getJSONObject(i);
            String date=day.getString("date");
            p.done.put(date,day.optInt("mask"));
            if(day.optBoolean("complete")) p.complete.add(date);
        }
        return p;
    }
    static PendingIntent alarm(Context c,int id){
        return PendingIntent.getBroadcast(c,id,new Intent(c,Reminders.class).setAction(ALARM),FLAGS);
    }
    static void setNext(Context c,long next){
        AlarmManager a=alarms(c);
        PendingIntent precise=alarm(c,1), fallback=alarm(c,2);
        a.cancel(precise);a.cancel(fallback);
        prefs(c).edit().putLong("next",next).apply();
        if(next==Long.MAX_VALUE) return;
        // An inexact backup survives revocation of exact-alarm access.
        a.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP,next,fallback);
        if(exact(c)) try {a.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP,next,precise);}
        catch(SecurityException ignored) {}
    }
    static void refresh(Context c,boolean deliver){
        SharedPreferences sp=prefs(c);
        long now=System.currentTimeMillis(), earliest=sp.getLong("next",Long.MAX_VALUE);
        if(!nm(c).areNotificationsEnabled()){setNext(c,Long.MAX_VALUE);return;}
        Planner p;
        try{p=decode(sp.getString("config","{}"));}catch(JSONException bad){return;}
        ZoneId zone=ZoneId.systemDefault();
        long next=Long.MAX_VALUE;
        Set<String> live=new HashSet<>();
        for(Planner.Event ev:p.events(now,zone)){
            live.add(ev.key);
            long snooze=sp.getLong("delay:"+ev.key,0);
            if(snooze>0) ev.at=snooze;
            else if(sp.contains("sent:"+ev.key)) continue;
            if(ev.at>now){next=Math.min(next,ev.at);continue;}
            if((deliver || earliest<=now) && ev.at>=earliest && now-ev.at<=20*Planner.MIN){
                if(!show(c,ev.key,ev.kind,ev.text)) continue;
                sp.edit().putBoolean("sent:"+ev.key,true).remove("delay:"+ev.key).apply();
            }
        }
        for(String k:sp.getAll().keySet()){
            if(k.startsWith("delay:") || k.startsWith("sent:")){
                String tag=k.substring(k.indexOf(':')+1);
                if(!live.contains(tag)){
                    nm(c).cancel(tag,1);
                    if(k.startsWith("delay:") || tag.compareTo(LocalDate.now(zone).minusDays(1).toString())<0)
                        sp.edit().remove(k).apply();
                }
            }
        }
        setNext(c,next);
    }
    static boolean show(Context c,String key,int kind,String text){
        NotificationChannel channel=nm(c).getNotificationChannel(Planner.CHANNELS[kind]);
        if(channel==null || channel.getImportance()==NotificationManager.IMPORTANCE_NONE) return false;
        Intent open=new Intent(c,MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP|Intent.FLAG_ACTIVITY_SINGLE_TOP);
        Notification.Builder builder=new Notification.Builder(c,Planner.CHANNELS[kind])
            .setSmallIcon(android.R.drawable.ic_lock_idle_alarm).setContentTitle("میزان")
            .setVisibility(Notification.VISIBILITY_PRIVATE).setContentText(text)
            .setStyle(new Notification.BigTextStyle().bigText(text)).setAutoCancel(true)
            .setContentIntent(PendingIntent.getActivity(c,0,open,FLAGS));
        if(!key.equals("test")){
            Intent delay=new Intent(c,Reminders.class).setAction(SNOOZE).setData(Uri.fromParts("mizan",key,null));
            builder.addAction(new Notification.Action.Builder(android.R.drawable.ic_lock_idle_alarm,"۱۰ دقیقه بعد",
                PendingIntent.getBroadcast(c,3,delay,FLAGS)).build());
        }
        try{nm(c).notify(key,1,builder.build());return true;}catch(SecurityException ignored){return false;}
    }
    @Override public void onReceive(Context c,Intent intent){
        String action=intent.getAction();
        if(SNOOZE.equals(action) && intent.getData()!=null){
            String key=intent.getData().getSchemeSpecificPart();
            if(!prefs(c).contains("sent:"+key)) return;
            nm(c).cancel(key,1);
            prefs(c).edit().putLong("delay:"+key,System.currentTimeMillis()+10*Planner.MIN).apply();
        }
        refresh(c,ALARM.equals(action));
    }
}
