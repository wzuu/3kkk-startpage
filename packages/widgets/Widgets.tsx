import { Ledger, useLedgerDay } from "./Subscriptions";
import { useContext, type ReactNode } from "react";
import { iso } from "../storage/subscriptions";
import { useState, useEffect, useRef } from "react";
import {
  MapPin,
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
import type { Config, Patch } from "../../apps/desktop/data";

function Calendar({
  now,
  d,
  open,
  set,
}: {
  now: Date;
  d: Config;
  open: string;
  set: (key: string) => void;
}) {
  const [offset, move] = useState(0);
  const [selected, pick] = useState<number>();
  const date = new Date(now.getFullYear(), now.getMonth() + offset, 1);
  const { open: launch, calendar } = useContext(Ledger);
  const schedule = useLedgerDay(date);
  const days = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  const weekday = d.sunday ? "日一二三四五六" : "一二三四五六日";
  const start = (date.getDay() + (d.sunday ? 0 : 6)) % 7;
  const focus = new Date(
    date.getFullYear(),
    date.getMonth(),
    selected ?? (offset ? 1 : now.getDate()),
  );
  function change(n: number) {
    move(n);
    pick(undefined);
    set("");
  }
  return (
    <section
      className={"calendar tile " + (d.calendarWide ? "wide" : "")}
      aria-label="日历"
    >
      {d.calendarWide && (
        <div className="day-summary">
          星期{"日一二三四五六"[focus.getDay()]}
          <strong>{focus.getDate()}</strong>
          {focus.getFullYear()}年{focus.getMonth() + 1}月
        </div>
      )}
      <div className="grid-month">
        <div className="month-head">
          <button aria-label="回到今天" onClick={() => change(0)}>
            {offset ? date.getFullYear() + "年" : ""}
            {date.getMonth() + 1}月
          </button>
          <button aria-label="上个月" onClick={() => change(offset - 1)}>
            <ChevronLeft size={14} />
          </button>
          <button aria-label="下个月" onClick={() => change(offset + 1)}>
            <ChevronRight size={14} />
          </button>
        </div>
        <div
          className="month"
          style={{
            gridTemplateRows:
              "repeat(" + (1 + Math.ceil((start + days) / 7)) + ",1fr)",
          }}
        >
          {[...weekday].map((day) => (
            <b key={day}>{day}</b>
          ))}
          {Array.from({ length: days }, (_, i) => (
            <button
              key={i}
              style={{ gridColumnStart: i === 0 ? start + 1 : undefined }}
              className={
                [0, 6].includes((date.getDay() + i) % 7) ? "weekend" : ""
              }
              aria-current={
                !offset && now.getDate() === i + 1 ? "date" : undefined
              }
              data-billing={schedule[i] || undefined}
              aria-pressed={
                selected === i + 1 && (d.calendarWide || open === "date")
              }
              onClick={() => {
                const clear =
                  selected === i + 1 && (d.calendarWide || open === "date");
                if (calendar && schedule[i]) {
                  const day = new Date(
                    date.getFullYear(),
                    date.getMonth(),
                    i + 1,
                  );
                  launch({
                    page: "day",
                    date: iso(day),
                  });
                  return;
                }
                pick(clear ? undefined : i + 1);
                set(clear ? "" : "date");
              }}
            >
              {i + 1}
            </button>
          ))}
        </div>
      </div>
      {selected && open === "date" && !d.calendarWide && (
        <div className="popup selected-date">
          <b>{focus.toLocaleDateString("zh-CN", { dateStyle: "full" })}</b>
          <button onClick={() => change(0)}>回到今天</button>
        </div>
      )}
    </section>
  );
}
export function Clock() {
  const [now, time] = useState(new Date());
  useEffect(() => {
    const id = setInterval(() => time(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <time>
      {now.getMonth() + 1}月{now.getDate()}日 周{"日一二三四五六"[now.getDay()]}
      {"   "}
      {now.toTimeString().slice(0, 5)}
    </time>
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
  hourly?: { time: string[]; weather_code: number[]; temperature_2m: number[] };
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
        if (!force && old.hourly && Date.now() - old.stamp < 1800000) return;
      }
      try {
        const params = new URLSearchParams({
          latitude: String(d.lat),
          longitude: String(d.lon),
          current:
            "is_day,temperature_2m,weather_code,apparent_temperature,relative_humidity_2m,wind_speed_10m",
          daily:
            "temperature_2m_max,temperature_2m_min,weather_code,precipitation_probability_max",
          hourly: "temperature_2m,weather_code",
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
        const { current, daily, hourly } = await res.json();
        if (!daily?.time || !Number.isFinite(current?.temperature_2m))
          throw Error();
        const data = { current, daily, hourly, stamp: Date.now() };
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
  const code = c?.weather_code ?? 1;
  const theme =
    c?.is_day === 0
      ? "night-sky"
      : code >= 95
        ? "storm"
        : (code >= 71 && code <= 77) || code >= 85
          ? "snow"
          : code > 48
            ? "rain"
            : code >= 3
              ? "overcast"
              : code === 0
                ? "sunny"
                : "cloudy";
  const hours = forecast?.hourly;
  const currentTime = String(c?.time || "");
  return (
    <div className="widget">
      <button
        aria-label={d.city ? d.city + "天气详情" : "选择城市"}
        className={"tile forecast " + theme + (d.weatherWide ? " wide" : "")}
        onClick={d.city ? toggle : settings}
      >
        {d.city ? (
          <span className="current-weather">
            <b>{d.city}</b>
            {c && forecast ? (
              <>
                <strong>{temp(c.temperature_2m).slice(0, -1)}</strong>
                <span className="sky-icon">{condition(code)}</span>
                <span>
                  高 {temp(forecast.daily.temperature_2m_max[0]).slice(0, -1)}
                  　低 {temp(forecast.daily.temperature_2m_min[0]).slice(0, -1)}
                </span>
              </>
            ) : (
              <span>{failed ? "天气暂不可用" : "更新中…"}</span>
            )}
          </span>
        ) : (
          <span className="choose-city">
            <b>天气</b>
            <CloudSun size={53} />
            <span>
              <MapPin size={15} />
              选择城市
            </span>
          </span>
        )}
        {d.weatherWide && hours && (
          <span className="hourly">
            {hours.time
              .map((t, i) => ({ t, i }))
              .filter(({ t }) => t > currentTime)
              .slice(0, 4)
              .map(({ t, i }) => (
                <span key={t}>
                  {t.slice(11, 13)}时
                  <span>{condition(hours.weather_code[i])}</span>
                  {temp(hours.temperature_2m[i]).slice(0, -1)}
                </span>
              ))}
          </span>
        )}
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
export function Widgets({
  d,
  settings,
  children,
}: {
  d: Config;
  settings: () => void;
  children?: ReactNode;
}) {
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
    <div
      className={"widgets " + (d.vertical ? "vertical" : "")}
      style={{ gap: d.widgetGap }}
      ref={root}
    >
      <div className="widget-strip" style={{ gap: d.widgetGap }}>
        {" "}
        {d.date && <Calendar now={now} d={d} open={open} set={set} />}{" "}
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
      {children}{" "}
    </div>
  );
}
