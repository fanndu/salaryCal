"use client";

import { useState } from "react";
import Link from "next/link";
import * as XLSX from "xlsx";
import { getSupabase } from "@/lib/supabase";
import { calculateAndStore } from "@/lib/calculate";

export default function UploadPage() {
  const [status, setStatus] = useState("");
  const [loadingCities, setLoadingCities] = useState(false);
  const [loadingSalaries, setLoadingSalaries] = useState(false);
  const [loadingCalc, setLoadingCalc] = useState(false);

  async function handleUploadCities(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoadingCities(true);
    setStatus("正在上传城市标准数据...");

    try {
      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data);
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json(sheet) as Record<string, unknown>[];

      if (rows.length > 0) {
        console.log("cities Excel 列名:", Object.keys(rows[0]));
      }

      // 规范化列名：去空格、转小写、模糊匹配
      const records = rows.map((row) => {
        const normalized: Record<string, unknown> = {};
        for (const [key, val] of Object.entries(row)) {
          normalized[key.trim().toLowerCase()] = val;
        }
        // 模糊查找：按关键字匹配列名（兼容拼写错误如 city_namte）
        const findVal = (keywords: string[]): unknown => {
          for (const kw of keywords) {
            for (const [k, v] of Object.entries(normalized)) {
              if (k.includes(kw)) return v;
            }
          }
          return undefined;
        };
        return {
          city_name: String(findVal(["city_name", "城市名"]) ?? "佛山"),
          year: String(findVal(["year", "年份"]) ?? ""),
          base_min: Number(findVal(["base_min", "基数下限"]) ?? 0),
          base_max: Number(findVal(["base_max", "基数上限"]) ?? 0),
          rate: Number(findVal(["rate", "缴纳比例"]) ?? 0),
        };
      });

      console.log("cities 解析后的记录:", JSON.stringify(records, null, 2));

      // 清空后重新插入
      const supabase = getSupabase();
      const { error: delErr } = await supabase.from("cities").delete().neq("id", 0);
      console.log("cities 删除结果:", delErr);
      const { data: insData, error } = await supabase.from("cities").insert(records).select();
      console.log("cities 插入结果:", { insData, error });

      if (error) throw error;
      setStatus(`✅ 城市标准上传成功！共 ${records.length} 条记录`);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : typeof err === "object" && err !== null && "message" in err
            ? String((err as { message: unknown }).message)
            : String(err);
      setStatus(`❌ 上传失败: ${msg}`);
    } finally {
      setLoadingCities(false);
      e.target.value = "";
    }
  }

  async function handleUploadSalaries(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoadingSalaries(true);
    setStatus("正在上传员工工资数据...");

    try {
      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data);
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json(sheet) as Record<string, unknown>[];

      if (rows.length > 0) {
        console.log("salaries Excel 列名:", Object.keys(rows[0]));
      }

      // 规范化列名：去空格、转小写、模糊匹配
      const records = rows.map((row) => {
        const normalized: Record<string, unknown> = {};
        for (const [key, val] of Object.entries(row)) {
          normalized[key.trim().toLowerCase()] = val;
        }
        const findVal = (keywords: string[]): unknown => {
          for (const kw of keywords) {
            for (const [k, v] of Object.entries(normalized)) {
              if (k.includes(kw)) return v;
            }
          }
          return undefined;
        };
        return {
          employee_id: String(findVal(["employee_id", "员工工号"]) ?? ""),
          employee_name: String(findVal(["employee_name", "员工姓名"]) ?? ""),
          month: String(findVal(["month", "月份"]) ?? ""),
          salary_amount: Number(findVal(["salary_amount", "工资金额"]) ?? 0),
        };
      });

      console.log("salaries 解析后的记录:", JSON.stringify(records.slice(0, 3), null, 2));

      // 清空后重新插入
      const supabase = getSupabase();
      const { error: delErr } = await supabase.from("salaries").delete().neq("id", 0);
      console.log("salaries 删除结果:", delErr);
      const { data: insData, error } = await supabase.from("salaries").insert(records).select();
      console.log("salaries 插入结果:", { insCount: insData?.length, error });

      if (error) throw error;
      setStatus(`✅ 员工工资上传成功！共 ${records.length} 条记录`);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : typeof err === "object" && err !== null && "message" in err
            ? String((err as { message: unknown }).message)
            : String(err);
      setStatus(`❌ 上传失败: ${msg}`);
    } finally {
      setLoadingSalaries(false);
      e.target.value = "";
    }
  }

  async function handleCalculate() {
    setLoadingCalc(true);
    setStatus("正在执行计算...");

    try {
      const result = await calculateAndStore();
      setStatus(result.success ? `✅ ${result.message}` : `⚠️ ${result.message}`);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : typeof err === "object" && err !== null && "message" in err
            ? String((err as { message: unknown }).message)
            : String(err);
      setStatus(`❌ 计算失败: ${msg}`);
    } finally {
      setLoadingCalc(false);
    }
  }

  return (
    <div className="flex flex-1 items-center justify-center">
      <div className="w-full max-w-xl px-4">
        <div className="mb-6">
          <Link
            href="/"
            className="text-sm text-gray-400 hover:text-gray-600 transition-colors"
          >
            ← 返回首页
          </Link>
        </div>

        <h1 className="text-2xl font-bold text-gray-900 mb-2">数据上传与操作</h1>
        <p className="text-gray-500 text-sm mb-8">
          上传 Excel 数据文件，然后执行计算
        </p>

        <div className="space-y-4">
          {/* 上传城市标准 */}
          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="font-semibold text-gray-800 mb-1">上传城市标准</h2>
            <p className="text-xs text-gray-400 mb-4">
              Excel 列：city_name, year, base_min, base_max, rate
            </p>
            <label
              className={`inline-flex items-center px-4 py-2 rounded-lg text-sm font-medium text-white transition-colors ${
                loadingCities
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-blue-600 hover:bg-blue-700 cursor-pointer"
              }`}
            >
              {loadingCities ? "上传中..." : "选择文件并上传"}
              <input
                type="file"
                accept=".xlsx,.xls"
                onChange={handleUploadCities}
                disabled={loadingCities}
                className="hidden"
              />
            </label>
          </div>

          {/* 上传员工工资 */}
          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="font-semibold text-gray-800 mb-1">上传员工工资</h2>
            <p className="text-xs text-gray-400 mb-4">
              Excel 列：employee_id, employee_name, month, salary_amount
            </p>
            <label
              className={`inline-flex items-center px-4 py-2 rounded-lg text-sm font-medium text-white transition-colors ${
                loadingSalaries
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-green-600 hover:bg-green-700 cursor-pointer"
              }`}
            >
              {loadingSalaries ? "上传中..." : "选择文件并上传"}
              <input
                type="file"
                accept=".xlsx,.xls"
                onChange={handleUploadSalaries}
                disabled={loadingSalaries}
                className="hidden"
              />
            </label>
          </div>

          {/* 执行计算 */}
          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="font-semibold text-gray-800 mb-1">执行计算</h2>
            <p className="text-xs text-gray-400 mb-4">
              根据已上传的数据，计算公司应缴纳金额并存入结果表
            </p>
            <button
              onClick={handleCalculate}
              disabled={loadingCalc}
              className={`inline-flex items-center px-4 py-2 rounded-lg text-sm font-medium text-white transition-colors ${
                loadingCalc
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-indigo-600 hover:bg-indigo-700 cursor-pointer"
              }`}
            >
              {loadingCalc ? "计算中..." : "执行计算并存储结果"}
            </button>
          </div>
        </div>

        {/* 状态提示 */}
        {status && (
          <div className="mt-6 rounded-lg border border-gray-200 bg-white p-4 text-sm text-gray-700 shadow-sm">
            {status}
          </div>
        )}
      </div>
    </div>
  );
}
