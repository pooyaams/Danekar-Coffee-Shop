"use client"
import {
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";

import { number } from "@/lib/admin/utils";
import { toToman } from "@/lib/utils";

export default function SalesChart({ sales }) {
    const maxSales = Math.max(...sales.map((item) => item.total), 0);

    const highestSalesIndex = sales.reduce(
        (highestIndex, item, index) =>
            item.total > sales[highestIndex].total ? index : highestIndex,
        0,
    );

    return (
        <section className="min-w-0 rounded-2xl border border-border bg-surface p-5 shadow-sm">
            <div className="mb-8 flex items-center justify-between gap-3">
                <div>
                    <h2 className="text-text">روند فروش</h2>
                    <p className="mt-1 text-sm text-text-soft">
                        میزان فروش در ۷ روز اخیر
                    </p>
                </div>

                <span className="rounded-full bg-bg-soft px-3 py-1.5 text-xs text-text-soft">
                    ۷ روز اخیر
                </span>
            </div>

            <div className="h-64 w-full" dir="ltr">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                        data={sales}
                        margin={{
                            top: 8,
                            right: 8,
                            left: 8,
                            bottom: 0,
                        }}
                    >
                        <CartesianGrid
                            vertical={false}
                            stroke="var(--color-border)"
                            strokeDasharray="4 4"
                        />

                        <XAxis
                            dataKey="date"
                            axisLine={false}
                            tickLine={false}
                            tick={{
                                fill: "var(--color-text-soft)",
                                fontSize: 11,
                            }}
                            tickMargin={12}
                            interval={0}
                        />

                        <YAxis
                            orientation="right"
                            axisLine={false}
                            tickLine={false}
                            tick={{
                                fill: "var(--color-text-soft)",
                                fontSize: 11,
                            }}
                            tickFormatter={number}
                            width={65}
                        />

                        <Tooltip
                            cursor={{
                                fill: "var(--color-bg-soft)",
                            }}
                            formatter={(value) => [
                                toToman(Number(value)),
                                "فروش",
                            ]}
                            labelFormatter={(label) => `تاریخ: ${label}`}
                            contentStyle={{
                                backgroundColor: "var(--color-surface)",
                                border: "1px solid var(--color-border)",
                                borderRadius: "12px",
                                color: "var(--color-text)",
                                direction: "rtl",
                            }}
                            labelStyle={{
                                color: "var(--color-text-soft)",
                                marginBottom: "6px",
                            }}
                        />

                        <Bar
                            dataKey="total"
                            name="فروش"
                            radius={[6, 6, 0, 0]}
                            maxBarSize={40}
                            minPointSize={0}
                        >
                            {sales.map((item, index) => (
                                <Cell
                                    key={item.date}
                                    fill={
                                        maxSales > 0 &&
                                        index === highestSalesIndex
                                            ? "var(--color-gold)"
                                            : "var(--color-gold)"
                                    }
                                    opacity={
                                        maxSales > 0 &&
                                        index === highestSalesIndex
                                            ? 1
                                            : 0.45
                                    }
                                />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>

            <div className="mt-5 flex items-center justify-between gap-3 border-t border-border pt-4 text-xs text-text-soft">
                <span className="flex items-center gap-2">
                    <i className="size-2.5 rounded-sm bg-gold" />
                    فروش روزانه
                </span>

                <b>مبالغ به تومان</b>
            </div>
        </section>
    );
}
