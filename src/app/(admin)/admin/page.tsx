"use client";

import { DollarSign, ShoppingBag, TrendingUp, Users } from "lucide-react"
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

const CHART_DATA = [
  { name: 'Mon', revenue: 4000 },
  { name: 'Tue', revenue: 3000 },
  { name: 'Wed', revenue: 5000 },
  { name: 'Thu', revenue: 4500 },
  { name: 'Fri', revenue: 6000 },
  { name: 'Sat', revenue: 8000 },
  { name: 'Sun', revenue: 7500 },
]

const METRICS = [
  { title: "Total Revenue", value: "₹45,231.89", icon: DollarSign, trend: "+20.1% from last month" },
  { title: "Orders", value: "+2350", icon: ShoppingBag, trend: "+180.1% from last month" },
  { title: "Customers", value: "+12,234", icon: Users, trend: "+19% from last month" },
  { title: "Active Now", value: "+573", icon: TrendingUp, trend: "+201 since last hour" },
]

export default function AdminDashboard() {
  return (
    <div className="flex flex-col gap-8">
      <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>

      {/* Metrics Cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {METRICS.map((metric) => (
          <div key={metric.title} className="rounded-xl border border-muted bg-background p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-medium text-muted">{metric.title}</h3>
              <metric.icon className="h-4 w-4 text-muted" />
            </div>
            <div className="mt-4">
              <div className="text-2xl font-bold">{metric.value}</div>
              <p className="text-xs text-muted mt-1">{metric.trend}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Sales Chart */}
      <div className="rounded-xl border border-muted bg-background p-6 shadow-sm">
        <h3 className="font-bold mb-6">Revenue Overview (Last 7 Days)</h3>
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={CHART_DATA}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--muted))" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "hsl(var(--muted))" }} dy={10} />
              <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "hsl(var(--muted))" }} dx={-10} tickFormatter={(val) => `₹${val}`} />
              <Tooltip 
                contentStyle={{ backgroundColor: "hsl(var(--background))", borderRadius: "8px", border: "1px solid hsl(var(--muted))" }}
                itemStyle={{ color: "hsl(var(--foreground))", fontWeight: "bold" }}
              />
              <Area type="monotone" dataKey="revenue" stroke="hsl(var(--accent))" fill="hsl(var(--accent))" fillOpacity={0.2} strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
        {/* Recent Orders */}
        <div className="rounded-xl border border-muted bg-background shadow-sm lg:col-span-4 overflow-hidden">
          <div className="p-6 border-b border-muted">
            <h3 className="font-bold">Recent Orders</h3>
          </div>
          <div className="p-0 overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted bg-secondary/50 border-b border-muted">
                <tr>
                  <th className="px-6 py-3 font-medium">Order</th>
                  <th className="px-6 py-3 font-medium">Customer</th>
                  <th className="px-6 py-3 font-medium">Status</th>
                  <th className="px-6 py-3 font-medium text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-muted">
                {[1, 2, 3, 4, 5].map((i) => (
                  <tr key={i} className="hover:bg-secondary/30">
                    <td className="px-6 py-4 font-medium">ORD-1000{i}</td>
                    <td className="px-6 py-4">Customer {i}</td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800">
                        Paid
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right font-medium">₹{(Math.random() * 200).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Top Products */}
        <div className="rounded-xl border border-muted bg-background shadow-sm lg:col-span-3 overflow-hidden">
           <div className="p-6 border-b border-muted">
            <h3 className="font-bold">Top Products</h3>
          </div>
          <div className="p-6 flex flex-col gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="h-10 w-10 rounded bg-secondary" />
                  <div>
                    <p className="text-sm font-bold">Premium Linen Shirt</p>
                    <p className="text-xs text-muted">{i * 12} sales</p>
                  </div>
                </div>
                <div className="text-sm font-bold">
                  ₹{(85 * i * 12).toFixed(2)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
