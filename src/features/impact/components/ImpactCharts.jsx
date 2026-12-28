'use client';

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';

export function ImpactCharts({ monthlyHistory = [], categoryBreakdown = [] }) {
  const hasMonthlyData = monthlyHistory.some((item) => (item.meals || 0) > 0);
  const hasCategoryData = categoryBreakdown.length > 0;

  return (
    <div className="grid lg:grid-cols-12 gap-6">
      <div className="lg:col-span-7 rounded-[22px] border border-border bg-card p-6 shadow-soft space-y-4">
        <div>
          <h3 className="font-display text-base font-semibold text-foreground">Monthly Meals Shared</h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Servings shared across neighborhoods over the last 6 months
          </p>
        </div>
        <div className="h-72 w-full">
          {hasMonthlyData ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyHistory} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis
                  dataKey="month"
                  tick={{ fontSize: 12 }}
                  className="fill-muted-foreground"
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 12 }}
                  className="fill-muted-foreground"
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--popover)',
                    borderColor: 'var(--border)',
                    borderRadius: '14px',
                    fontSize: '12px',
                    color: 'var(--popover-foreground)',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="meals"
                  name="Meals Shared"
                  stroke="#8B5CF6"
                  fill="#8B5CF6"
                  fillOpacity={0.14}
                  strokeWidth={2.2}
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center rounded-2xl border border-dashed border-border text-sm text-muted-foreground text-center px-4">
              No meal activity recorded in the last 6 months yet.
            </div>
          )}
        </div>
      </div>

      <div className="lg:col-span-5 rounded-[22px] border border-border bg-card p-6 shadow-soft space-y-4">
        <div>
          <h3 className="font-display text-base font-semibold text-foreground">Share by Category (%)</h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Distribution of surplus food types shared across neighborhoods
          </p>
        </div>
        <div className="h-72 w-full">
          {hasCategoryData ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={categoryBreakdown}
                layout="vertical"
                margin={{ top: 4, right: 16, left: 20, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={false} className="stroke-border" />
                <XAxis
                  type="number"
                  domain={[0, 100]}
                  tick={{ fontSize: 12 }}
                  className="fill-muted-foreground"
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="category"
                  width={105}
                  tick={{ fontSize: 12 }}
                  className="fill-muted-foreground"
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--popover)',
                    borderColor: 'var(--border)',
                    borderRadius: '14px',
                    fontSize: '12px',
                    color: 'var(--popover-foreground)',
                  }}
                />
                <Bar dataKey="share" name="Share %" fill="#16A34A" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center rounded-2xl border border-dashed border-border text-sm text-muted-foreground text-center px-4">
              Category breakdown will appear once food listings are posted.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
