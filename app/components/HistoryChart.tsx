"use client";

import Link from "next/link";
import MoodBadge from "./MoodBadge";
import { CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis, type TooltipProps } from "recharts";

type HistoryPoint = {
  id: string;
  entryId: string;
  date: string;
  mood: string;
  negative: boolean;
  sentimentScore: number;
};

const shortDate = new Intl.DateTimeFormat("en", { month: "short", day: "numeric", timeZone: "UTC" });
const shortDateWithYear = new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "2-digit", timeZone: "UTC" });
const fullDate = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" });
const entryTime = new Intl.DateTimeFormat("en", { hour: "numeric", minute: "2-digit", timeZone: "UTC", timeZoneName: "short" });

function ChartTooltip({ active, payload }: TooltipProps<number, string>) {
  const point = payload?.[0]?.payload as HistoryPoint | undefined;
  if (!active || !point) return null;

  return (
    <div className="chart-tooltip">
      <time dateTime={point.date}>{fullDate.format(new Date(point.date))} · {entryTime.format(new Date(point.date))}</time>
      <MoodBadge mood={point.mood} negative={point.negative} sentimentScore={point.sentimentScore} />
      <span>Sentiment {point.sentimentScore} / 10</span>
    </div>
  );
}

export default function HistoryChart({ data }: { data: HistoryPoint[] }) {
  const dateTicks = new Map<string, string>();
  const sameYear = data[0]?.date.slice(0, 4) === data.at(-1)?.date.slice(0, 4);
  const axisDate = sameYear ? shortDate : shortDateWithYear;
  let lastDay = "";
  for (const { id, date } of data) {
    const day = date.slice(0, 10);
    if (day !== lastDay) dateTicks.set(id, axisDate.format(new Date(date)));
    lastDay = day;
  }

  return (
    <>
      {data.length > 1 && <div className="history-chart" aria-hidden="true">
        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
          <LineChart data={data} margin={{ left: 0, right: 22, bottom: 8, top: 12 }} accessibilityLayer={false}>
            <CartesianGrid vertical={false} stroke="var(--line)" />
            <XAxis dataKey="id" ticks={[...dateTicks.keys()]} tickFormatter={(id: string) => dateTicks.get(id) ?? ""} interval="preserveStartEnd" tick={{ fill: "var(--muted)", fontSize: 12 }} tickLine={false} axisLine={false} minTickGap={18} />
            <YAxis domain={[-10, 10]} ticks={[-10, -5, 0, 5, 10]} tick={{ fill: "var(--muted)", fontSize: 12 }} tickLine={false} axisLine={false} width={34} />
            <ReferenceLine y={0} stroke="var(--line-strong)" strokeDasharray="4 4" />
            <Tooltip trigger="click" content={<ChartTooltip />} />
            <Line type="monotone" dataKey="sentimentScore" stroke="var(--accent)" strokeWidth={2.5} dot={{ r: 3, fill: "var(--surface)" }} activeDot={{ r: 5 }} isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>}
      <details className="chart-data">
        <summary>View recorded moods</summary>
        <table>
          <thead><tr><th scope="col">Entry date</th><th scope="col">Mood</th><th scope="col">Sentiment</th></tr></thead>
          <tbody>
            {data.map(({ id, date, entryId, mood, negative, sentimentScore }) => (
              <tr key={id}>
                <td>
                  <Link href={`/journal/${entryId}`}>
                    <time dateTime={date}>
                      {fullDate.format(new Date(date))}
                      <span className="chart-entry-time">{entryTime.format(new Date(date))}</span>
                    </time>
                  </Link>
                </td>
                <td><MoodBadge mood={mood} negative={negative} sentimentScore={sentimentScore} /></td>
                <td>{sentimentScore} / 10</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </>
  );
}
