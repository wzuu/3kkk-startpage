import { useState, useEffect, useRef } from "react";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  CloudSun,
  CloudRain,
  Cloud,
  CloudLightning,
  CloudFog,
  Sun,
  Snowflake,
  LocateFixed,
  RefreshCw,
} from "lucide-react";
import type { Config, Patch } from "./data";

function Calendar({ now }: { now: Date }) {
  const [offset, move] = useState(0);
  const date = new Date(now.getFullYear(), now.getMonth() + offset, 1);
  const days = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  return (
    <section className="popup">
      <div className="row">
        <button aria-label="上个月" onClick={() => move(offset - 1)}>
          <ChevronLeft />
        </button>
        <b>
          {date.getFullYear()}年{date.getMonth() + 1}月
        </b>
        <button aria-label="下个月" onClick={() => move(offset + 1)}>
          <ChevronRight />
        </button>
      </div>
      <div className="month">
        {[..."一二三四五六日"].map((day) => (
          <b key={day}>{day}</b>
        ))}
        {Array.from({ length: days }, (_, i) => (
          <span
            key={i}
            style={{
              gridColumnStart:
                i === 0 ? ((date.getDay() + 6) % 7) + 1 : undefined,
            }}
            aria-current={
              !offset && now.getDate() === i + 1 ? "date" : undefined
            }
          >
            {i + 1}
          </span>
        ))}
      </div>
      <button className="today" onClick={() => move(0)}>
        回到今天
      </button>
    </section>
  );
}
type Place = {
  name: string;
  admin1?: string;
  country?: string;
  latitude: number;
  longitude: number;
};
export function Cities({ d, patch }: { d: Config; patch: Patch }) {
  const [places, list] = useState<Place[]>([]);
  const [message, status] = useState("");
  function choose(p: Place) {
    patch({
      city: p.name,
      lat: +p.latitude.toFixed(3),
      lon: +p.longitude.toFixed(3),
    });
    list([]);
    status("");
  }
  return (
    <>
      <div className="row">
        {d.city || "尚未选择城市"}
        <button
          className="inline-flex gap-2"
          onClick={() => {
            if (!navigator.geolocation)
              return status("浏览器不支持定位，请搜索城市");
            status("正在定位…");
            navigator.geolocation.getCurrentPosition(
              ({ coords }) =>
                choose({
                  name: "当前位置",
                  latitude: coords.latitude,
                  longitude: coords.longitude,
                }),
              () => status("无法定位，请手动搜索城市"),
              { timeout: 10000 },
            );
          }}
        >
          <LocateFixed size={18} />
          使用当前位置
        </button>
      </div>
      <form
        className="city"
        onSubmit={async (e) => {
          e.preventDefault();
          const q = String(new FormData(e.currentTarget).get("city")).trim();
          if (!q) return;
          list([]);
          status("搜索中…");
          try {
            const res = await fetch(
              "https://geocoding-api.open-meteo.com/v1/search?language=zh&count=5&name=" +
                encodeURIComponent(q),
              { signal: AbortSignal.timeout(8000) },
            );
            if (!res.ok) throw Error();
            const { results = [] } = await res.json();
            list(results);
            status(results.length ? "" : "没有找到城市，请尝试拼音或其他名称");
          } catch {
            status("城市搜索暂不可用，请稍后重试");
          }
        }}
      >
        <input name="city" placeholder="输入城市名称" aria-label="城市名称" />
        <button>搜索城市</button>
      </form>
      {message}
      {places.map((p) => (
        <button
          className="row"
          key={p.latitude + "," + p.longitude}
          onClick={() => choose(p)}
        >
          {[p.name, p.admin1, p.country].filter(Boolean).join(" · ")}
        </button>
      ))}
      <small>
        天气数据来自{" "}
        <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">
          Open-Meteo
        </a>
        ，每 30 分钟更新。查询时会发送所选经纬度，备份中也包含该位置。
      </small>
    </>
  );
}
function condition(code: number) {
  const [Icon, text] =
    code === 0
      ? ([Sun, "晴"] as const)
      : code <= 2
        ? ([CloudSun, "多云"] as const)
        : code === 3
          ? ([Cloud, "阴"] as const)
          : code <= 48
            ? ([CloudFog, "雾"] as const)
            : code >= 95
              ? ([CloudLightning, "雷雨"] as const)
              : (code >= 71 && code <= 77) || code >= 85
                ? ([Snowflake, "雪"] as const)
                : ([CloudRain, "雨"] as const);
  return (
    <>
      <Icon size={19} />
      {text}
    </>
  );
}
type Forecast = {
  stamp: number;
  current: Record<string, number>;
  daily: {
    time: string[];
    weather_code: number[];
    temperature_2m_min: number[];
    temperature_2m_max: number[];
    precipitation_probability_max: number[];
  };
};
function Weather({
  d,
  open,
  toggle,
  settings,
}: {
  d: Config;
  open: boolean;
  toggle: () => void;
  settings: () => void;
}) {
  const [forecast, update] = useState<Forecast>();
  const [failed, fail] = useState(false);
  const [version, refresh] = useState(0);
  useEffect(() => {
    if (!d.city) return;
    const cache = "forecast:" + d.lat + "," + d.lon;
    const controller = new AbortController();
    async function load(force = false) {
      let old: Forecast | undefined;
      try {
        old = JSON.parse(localStorage.getItem(cache) || "null");
      } catch {}
      if (old?.current && old.daily) {
        update(old);
        if (!force && Date.now() - old.stamp < 1800000) return;
      }
      try {
        const params = new URLSearchParams({
          latitude: String(d.lat),
          longitude: String(d.lon),
          current:
            "temperature_2m,weather_code,apparent_temperature,relative_humidity_2m,wind_speed_10m",
          daily:
            "temperature_2m_max,temperature_2m_min,weather_code,precipitation_probability_max",
          timezone: "auto",
          forecast_days: "4",
        });
        const res = await fetch(
          "https://api.open-meteo.com/v1/forecast?" + params,
          {
            signal: AbortSignal.any([
              controller.signal,
              AbortSignal.timeout(9000),
            ]),
          },
        );
        if (!res.ok) throw Error();
        const { current, daily } = await res.json();
        if (!daily?.time || !Number.isFinite(current?.temperature_2m))
          throw Error();
        const data = { current, daily, stamp: Date.now() };
        update(data);
        fail(false);
        try {
          localStorage.setItem(cache, JSON.stringify(data));
        } catch {}
      } catch {
        if (!controller.signal.aborted) fail(true);
      }
    }
    load(version > 0);
    const timer = setInterval(() => load(), 1800000);
    return () => {
      clearInterval(timer);
      controller.abort();
    };
  }, [d.city, d.lat, d.lon, version]);
  const temp = (v: number) =>
    Math.round(d.fahrenheit ? v * 1.8 + 32 : v) +
    "°" +
    (d.fahrenheit ? "F" : "C");
  const c = forecast?.current;
  return (
    <div className="widget">
      <button className="line" onClick={d.city ? toggle : settings}>
        {c ? (
          <>
            {condition(c.weather_code)} {temp(c.temperature_2m)}
          </>
        ) : (
          <>
            <CloudSun />
            {d.city ? (failed ? "天气暂不可用" : "更新中…") : "选择城市"}
          </>
        )}{" "}
        {d.city}
      </button>
      {open && (
        <section className="popup weather">
          <div className="row">
            <button onClick={settings}>{d.city} · 更换</button>
            <button aria-label="刷新天气" onClick={() => refresh(version + 1)}>
              <RefreshCw size={17} />
            </button>
          </div>
          {failed && <p>更新失败，请稍后重试</p>}
          {forecast && c && (
            <>
              <h3>
                体感 {temp(c.apparent_temperature)} · 湿度{" "}
                {c.relative_humidity_2m}% · 风速 {c.wind_speed_10m} km/h
              </h3>
              {forecast.daily.time.map((day, i) => (
                <div key={day} className="row">
                  {day.slice(5)} {condition(forecast.daily.weather_code[i])}{" "}
                  {temp(forecast.daily.temperature_2m_min[i])} –{" "}
                  {temp(forecast.daily.temperature_2m_max[i])}{" "}
                  <span>
                    降水 {forecast.daily.precipitation_probability_max[i]}%
                  </span>
                </div>
              ))}
              <small>更新于 {new Date(forecast.stamp).toLocaleString()}</small>
            </>
          )}
          <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">
            Open-Meteo ↗
          </a>
        </section>
      )}
    </div>
  );
}
export function Widgets({ d, settings }: { d: Config; settings: () => void }) {
  const [now, time] = useState(new Date());
  const [open, set] = useState("");
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const id = setInterval(() => time(new Date()), 10000);
    function outside(e: PointerEvent) {
      if (!root.current?.contains(e.target as Node)) set("");
    }
    function escape(e: KeyboardEvent) {
      if (["Escape", "/", "k"].includes(e.key)) set("");
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      clearInterval(id);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, []);
  return (
    <div className="widgets" ref={root}>
      {(d.date || d.clock) && (
        <div className="widget">
          <button
            className="line"
            aria-label="日历"
            onClick={() => set(open === "date" ? "" : "date")}
          >
            {d.date && (
              <>
                <CalendarDays size={18} />
                {now.getMonth() + 1}月{now.getDate()}日 星期
                {"日一二三四五六"[now.getDay()]}
              </>
            )}
            {d.clock && <time>{now.toTimeString().slice(0, 5)}</time>}
          </button>
          {open === "date" && <Calendar now={now} />}
        </div>
      )}
      {d.weather && (
        <Weather
          key={d.lat + "," + d.lon}
          d={d}
          open={open === "weather"}
          toggle={() => set(open === "weather" ? "" : "weather")}
          settings={() => {
            set("");
            settings();
          }}
        />
      )}
    </div>
  );
}
