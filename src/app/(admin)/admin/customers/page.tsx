"use client";

import { Search, MoreHorizontal, User } from "lucide-react"

export default function AdminCustomers() {
  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-foreground">Customers</h1>
      </div>

      <div className="rounded-xl border border-muted bg-background shadow-sm overflow-hidden">
        <div className="p-4 border-b border-muted flex items-center justify-between bg-secondary/30">
          <div className="relative w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
            <input 
              type="text" 
              placeholder="Search customers..." 
              className="w-full rounded-md border border-muted bg-background pl-10 pr-4 py-2 text-sm outline-none focus:border-accent"
            />
          </div>
        </div>
        
        <table className="w-full text-sm text-left">
          <thead className="text-xs uppercase bg-secondary/50 text-muted border-b border-muted">
            <tr>
              <th className="px-6 py-4 font-semibold">Customer Name</th>
              <th className="px-6 py-4 font-semibold">Email</th>
              <th className="px-6 py-4 font-semibold">Total Orders</th>
              <th className="px-6 py-4 font-semibold">Total Spent</th>
              <th className="px-6 py-4 text-right font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-muted">
            {[1, 2, 3, 4, 5].map((i) => (
              <tr key={i} className="group hover:bg-secondary/20 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-full bg-accent/10 flex items-center justify-center text-accent">
                      <User className="h-4 w-4" />
                    </div>
                    <span className="font-medium text-foreground">John Doe {i}</span>
                  </div>
                </td>
                <td className="px-6 py-4 text-muted">john.doe{i}@example.com</td>
                <td className="px-6 py-4">{Math.floor(Math.random() * 10) + 1}</td>
                <td className="px-6 py-4 font-medium">₹{(Math.random() * 500 + 50).toFixed(2)}</td>
                <td className="px-6 py-4 text-right">
                  <button className="p-2 text-muted hover:text-foreground opacity-0 group-hover:opacity-100 transition-opacity">
                    <MoreHorizontal className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
