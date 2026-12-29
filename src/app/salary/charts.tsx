"use client";
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatINR } from "@/lib/utils";

interface Props {
  companyRows: { name: string; max: number; avg: number; count: number }[];
  countryRows: { country: string; avg: number; count: number }[];
  categoryRows: { category: string; avg: number; count: number }[];
}

const palette = ["#3b82f6", "#10b981", "#eab308", "#ef4444", "#8b5cf6", "#06b6d4", "#f97316", "#84cc16"];

export function SalaryCharts({ companyRows, countryRows, categoryRows }: Props) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      <div className="panel-pad">
        <div className="text-[13px] font-medium">Top companies by max salary</div>
        <div className="text-[11px] text-muted">INR equivalent · higher is better</div>
        <div className="mt-4 h-[320px]">
          <ResponsiveContainer>
            <BarChart data={companyRows} layout="vertical" margin={{ top: 5, right: 20, left: 90, bottom: 0 }}>
              <CartesianGrid horizontal={false} stroke="rgb(var(--border))" />
              <XAxis type="number" tickFormatter={formatINR} tick={{ fill: "rgb(var(--muted))", fontSize: 11 }} />
              <YAxis type="category" dataKey="name" tick={{ fill: "rgb(var(--muted))", fontSize: 11 }} width={110} />
              <Tooltip formatter={(v: number) => formatINR(v)} contentStyle={{ background: "rgb(var(--panel))", border: "1px solid rgb(var(--border))", borderRadius: 8, fontSize: 12 }} />
              <Bar dataKey="max" radius={[0, 4, 4, 0]}>
                {companyRows.map((_, i) => <Cell key={i} fill={palette[i % palette.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="panel-pad">
        <div className="text-[13px] font-medium">Average salary by country</div>
        <div className="text-[11px] text-muted">Where our approved employers pay most</div>
        <div className="mt-4 h-[320px]">
          <ResponsiveContainer>
            <BarChart data={countryRows}>
              <CartesianGrid vertical={false} stroke="rgb(var(--border))" />
              <XAxis dataKey="country" tick={{ fill: "rgb(var(--muted))", fontSize: 11 }} />
              <YAxis tickFormatter={formatINR} tick={{ fill: "rgb(var(--muted))", fontSize: 11 }} />
              <Tooltip formatter={(v: number) => formatINR(v)} contentStyle={{ background: "rgb(var(--panel))", border: "1px solid rgb(var(--border))", borderRadius: 8, fontSize: 12 }} />
              <Bar dataKey="avg" radius={[4, 4, 0, 0]}>
                {countryRows.map((_, i) => <Cell key={i} fill={palette[i % palette.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="panel-pad lg:col-span-2">
        <div className="text-[13px] font-medium">Average salary by category</div>
        <div className="mt-4 h-[280px]">
          <ResponsiveContainer>
            <BarChart data={categoryRows}>
              <CartesianGrid vertical={false} stroke="rgb(var(--border))" />
              <XAxis dataKey="category" tick={{ fill: "rgb(var(--muted))", fontSize: 11 }} />
              <YAxis tickFormatter={formatINR} tick={{ fill: "rgb(var(--muted))", fontSize: 11 }} />
              <Tooltip formatter={(v: number) => formatINR(v)} contentStyle={{ background: "rgb(var(--panel))", border: "1px solid rgb(var(--border))", borderRadius: 8, fontSize: 12 }} />
              <Bar dataKey="avg" radius={[4, 4, 0, 0]}>
                {categoryRows.map((_, i) => <Cell key={i} fill={palette[i % palette.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
