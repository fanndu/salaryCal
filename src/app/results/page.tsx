"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getSupabase } from "@/lib/supabase";

interface ResultRow {
  id: number;
  employee_name: string;
  avg_salary: number;
  contribution_base: number;
  company_fee: number;
}

export default function ResultsPage() {
  const [results, setResults] = useState<ResultRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchResults() {
      try {
        const supabase = getSupabase();
        const { data, error } = await supabase
          .from("results")
          .select("*")
          .order("id");

      if (error) {
          setError(error.message);
        } else {
          setResults(data ?? []);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "未知错误");
      } finally {
        setLoading(false);
      }
    }
    fetchResults();
  }, []);

  return (
    <div className="flex flex-1 items-start justify-center pt-12 pb-12">
      <div className="w-full max-w-3xl px-4">
        <div className="mb-6">
          <Link
            href="/"
            className="text-sm text-gray-400 hover:text-gray-600 transition-colors"
          >
            ← 返回首页
          </Link>
        </div>

        <h1 className="text-2xl font-bold text-gray-900 mb-2">计算结果</h1>
        <p className="text-gray-500 text-sm mb-8">
          所有员工的五险一金计算结果
        </p>

        {loading && (
          <p className="text-gray-500 text-sm">加载中...</p>
        )}

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
            加载失败: {error}
          </div>
        )}

        {!loading && !error && results.length === 0 && (
          <div className="rounded-lg border border-gray-200 bg-white p-8 text-center text-gray-400 shadow-sm">
            暂无数据，请先在「数据上传」页面上传数据并执行计算
          </div>
        )}

        {!loading && !error && results.length > 0 && (
          <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50">
                  <th className="px-6 py-3 text-left font-semibold text-gray-600">
                    员工姓名
                  </th>
                  <th className="px-6 py-3 text-right font-semibold text-gray-600">
                    月平均工资
                  </th>
                  <th className="px-6 py-3 text-right font-semibold text-gray-600">
                    缴费基数
                  </th>
                  <th className="px-6 py-3 text-right font-semibold text-gray-600">
                    公司缴纳金额
                  </th>
                </tr>
              </thead>
              <tbody>
                {results.map((row) => (
                  <tr
                    key={row.id}
                    className="border-b border-gray-50 last:border-0 hover:bg-gray-50"
                  >
                    <td className="px-6 py-3 text-gray-800">
                      {row.employee_name}
                    </td>
                    <td className="px-6 py-3 text-right text-gray-600">
                      {row.avg_salary.toFixed(2)}
                    </td>
                    <td className="px-6 py-3 text-right text-gray-600">
                      {row.contribution_base.toFixed(2)}
                    </td>
                    <td className="px-6 py-3 text-right font-medium text-gray-800">
                      {row.company_fee.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
