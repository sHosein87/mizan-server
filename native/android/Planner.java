package dev.enzonic.mizanapp;

import java.time.*;
import java.util.*;
import static java.lang.Math.*;

final class Planner {
    static final String[] KEYS={"fajr","dhuhr","asr","maghrib","isha"};
    static final String[] NAMES={"صبح","ظهر","عصر","مغرب","عشا"};
    static final String[] CHANNELS={"daily","adhan","late"};
    static final long MIN=60000L, DAY=86400000L;
    static final double RAD=PI/180;
    static double fix(double a,double b){return a-b*floor(a/b);}
    static double offset(double jd,double fraction,double lat,double angle) {
        double d=jd+fraction-2451545;
        double g=fix(357.529+0.98560028*d,360)*RAD,q=fix(280.459+0.98564736*d,360);
        double l=(q+1.915*sin(g)+0.020*sin(2*g))*RAD, e=(23.439-0.00000036*d)*RAD;
        double ra=fix(atan2(cos(e)*sin(l),cos(l))/RAD,360)/15;
        if(angle==0) return fix(12-(q/15-ra),24);
        double decl=asin(sin(e)*sin(l));
        if(angle==-90) angle=-atan(1/(1+tan(abs(lat*RAD-decl))))/RAD;
        double v=(-sin(angle*RAD)-sin(decl)*sin(lat*RAD))/(cos(decl)*cos(lat*RAD));
        return acos(v)/RAD/15;
    }
    // Same solar angles, two iterations and local noon adjustment as M.prayerTimes.
    static long[] prayer(LocalDate date, ZoneId zone,double lat,double lng) {
        double jd=date.toEpochDay()+2440587.5-lng/360;
        double[] h={5,12,13,18,18},angles={17.7,0,-90,4.5,14};
        for(int pass=0;pass<2;pass++){
            for(int i=0;i<5;i++){
                double noon=offset(jd,h[i]/24,lat,0);
                h[i]= i==1?noon:noon+(i==0?-1:1)*offset(jd,h[i]/24,lat,angles[i]);
            }
        }
        long[] at=new long[5];
        for(int i=0;i<5;i++) at[i]=date.toEpochDay()*DAY+(long)((h[i]-lng/15)*3600000);
        long shift=round((date.atTime(12,0).atZone(zone).toInstant().toEpochMilli()-at[1])/(double)DAY);
        for(int i=0;i<5;i++) at[i]=Double.isFinite(h[i])?at[i]+shift*DAY:Long.MIN_VALUE;
        return at;
    }
    static final class Event {
        final String key, text;
        final int kind;
        long at;
        Event(LocalDate d,int kind,String tag,long at,String text){
            this.key=d+"-"+kind+"-"+tag;this.kind=kind;this.at=at;this.text=text;
        }
    }
    double lat=Double.NaN,lng=Double.NaN;
    boolean adhan, hasItems;
    int late,dayStart;
    int asrDelay=-1,ishaDelay=-1;
    static int delay(int n){return n>=0 && n<=180?n:-1;}
    final Set<LocalTime> daily=new TreeSet<>();
    final Map<String,Integer> done=new HashMap<>();
    final Set<String> complete=new HashSet<>();
    List<Event> events(long now,ZoneId zone) {
        List<Event> out=new ArrayList<>();
        LocalDate today=Instant.ofEpochMilli(now).atZone(zone).toLocalDate();
        for(int day=-1;day<=2;day++){
            LocalDate d=today.plusDays(day);
            Set<Long> dailyInstants=new HashSet<>();
            if(hasItems) for(LocalTime time:daily){
                long instant=d.atTime(time).atZone(zone).toInstant().toEpochMilli();
                LocalDate logical=time.getHour()<dayStart?d.minusDays(1):d;
                if(!complete.contains(logical.toString()) && dailyInstants.add(instant))
                    out.add(new Event(d,0,time.toString(),d.atTime(time).atZone(zone).toInstant().toEpochMilli(),"چند مورد از ثبت‌های روزانه باقی مانده است."));
            }
            if(!(abs(lat)<90 && abs(lng)<=180) || (!adhan && late==0)) continue;
            long[] times=prayer(d,zone,lat,lng);
            if(delay(asrDelay)>=0) times[2]=times[1]+asrDelay*MIN;
            if(delay(ishaDelay)>=0) times[4]=times[3]==Long.MIN_VALUE?Long.MIN_VALUE:times[3]+ishaDelay*MIN;
            for(int i=0;i<5;i++){
                if(times[i]==Long.MIN_VALUE || (done.getOrDefault(d.toString(),0)&(1<<i))!=0) continue;
                boolean second=i==2||i==4;
                boolean paired=(i==2 && asrDelay==0)||(i==4 && ishaDelay==0);
                int mask=done.getOrDefault(d.toString(),0);
                boolean both=((i==1 && asrDelay==0)||(i==3 && ishaDelay==0)) && (mask&(1<<(i+1)))==0;
                if(adhan && (!paired || (mask&(1<<(i-1)))!=0)) {
                    String text=both?"یادآوری نماز "+NAMES[i]+" و "+NAMES[i+1]:
                        second?"یادآوری نماز "+NAMES[i]:"وقت اذان "+NAMES[i]+" است.";
                    out.add(new Event(d,1,paired?KEYS[i-1]:KEYS[i],times[i],text));
                }
                if(late>0) out.add(new Event(d,2,KEYS[i],times[i]+late*MIN,"نماز "+NAMES[i]+" هنوز ثبت نشده است."));
            }
        }
        return out;
    }
}
