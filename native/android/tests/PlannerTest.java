package dev.enzonic.mizanapp;
import java.time.*;
import java.util.*;
public class PlannerTest {
    public static void main(String[] args) {
        ZoneId zone=ZoneId.of("Asia/Tehran");
        LocalDate date=LocalDate.of(2026,12,19);
        long now=date.atTime(12,0).atZone(zone).toInstant().toEpochMilli();
        long[] actual=Planner.prayer(date,zone,35.7,51.4);
        long[] expected={1797646141240L,1797669083985L,1797678350995L,1797687838851L,1797690876480L};
        for(int i=0;i<5;i++) assert Math.abs(actual[i]-expected[i])<2;
        Planner p=new Planner();
        assert p.events(now,zone).isEmpty();
        p.lat=35.7;p.lng=51.4;p.adhan=true;p.late=30;p.hasItems=true;
        p.daily.add(LocalTime.of(21,0));
        p.daily.add(LocalTime.of(1,0));p.dayStart=3;
        p.done.put(date.toString(),1);
        p.complete.add(date.toString());
        List<Planner.Event> events=p.events(now,zone);
        assert events.stream().noneMatch(e->e.key.startsWith(date.toString()) && e.key.endsWith("fajr"));
        assert events.stream().anyMatch(e->e.key.equals(date+"-2-dhuhr") && e.at==actual[1]+1800000);
        assert events.stream().noneMatch(e->e.key.equals(date+"-0-21:00") || e.key.equals(date.plusDays(1)+"-0-01:00"));
        assert events.stream().anyMatch(e->e.key.equals(date.plusDays(1)+"-0-21:00"));
        p.asrDelay=8;p.ishaDelay=45;
        List<Planner.Event> planned=p.events(now,zone);
        assert planned.stream().anyMatch(e->e.key.equals(date+"-1-asr") && e.at==actual[1]+8*Planner.MIN);
        assert planned.stream().anyMatch(e->e.key.equals(date+"-2-isha") && e.at==actual[3]+75*Planner.MIN);
        p.asrDelay=0;p.ishaDelay=0;
        List<Planner.Event> combined=p.events(now,zone);
        assert combined.stream().noneMatch(e->e.key.equals(date+"-1-asr")||e.key.equals(date+"-1-isha"));
        assert combined.stream().anyMatch(e->e.key.equals(date+"-1-dhuhr") && e.text.contains("ظهر و عصر"));
        assert Planner.delay(181)==-1 && Planner.delay(-5)==-1;
        Planner dst=new Planner();
        dst.hasItems=true;
        dst.daily.add(LocalTime.of(2,30));dst.daily.add(LocalTime.of(3,30));
        ZoneId berlin=ZoneId.of("Europe/Berlin");
        LocalDate march=LocalDate.of(2026,3,29);
        assert dst.events(march.atStartOfDay(berlin).toInstant().toEpochMilli(),berlin).stream()
            .filter(e->e.key.startsWith(march.toString())).count()==1;
        assert Planner.prayer(LocalDate.of(2026,6,21),berlin,69,18)[4]==Long.MIN_VALUE;
        p.done.put(date.toString(),2);
        assert p.events(now,zone).stream().anyMatch(e->e.key.equals(date+"-1-dhuhr") && e.text.endsWith("عصر"));
        System.out.println("Offline prayer, daily, day boundary, recorded prayer and late checks passed");
    }
}
