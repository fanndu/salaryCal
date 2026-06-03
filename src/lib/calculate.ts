import { getSupabase } from "./supabase";

export async function calculateAndStore(): Promise<{
  success: boolean;
  message: string;
}> {
  const supabase = getSupabase();

  // Step 1: 从 salaries 表读取所有数据
  const { data: salaries, error: salaryError } = await supabase
    .from("salaries")
    .select("*");

  if (salaryError) throw new Error(`读取工资数据失败: ${salaryError.message}`);
  if (!salaries || salaries.length === 0) {
    return { success: false, message: "工资数据为空，请先上传员工工资数据" };
  }

  // Step 2: 按 employee_name 分组，计算年度月平均工资
  const grouped: Record<
    string,
    { total: number; count: number; months: string[] }
  > = {};
  for (const row of salaries) {
    const name = row.employee_name;
    if (!grouped[name]) {
      grouped[name] = { total: 0, count: 0, months: [] };
    }
    grouped[name].total += row.salary_amount;
    grouped[name].count += 1;
    grouped[name].months.push(row.month);
  }

  // Step 3: 从 salaries 数据中提取年份，查询 cities 获取佛山标准
  const firstMonth = salaries[0].month; // e.g. "202401"
  const year = firstMonth.substring(0, 4);

  // 先查所有城市数据，再在代码中匹配（兼容 city_name 为空或含空格的情况）
  const { data: cityRows, error: cityError } = await supabase
    .from("cities")
    .select("*");

  if (cityError) throw new Error(`查询城市标准失败: ${cityError.message}`);
  if (!cityRows || cityRows.length === 0) {
    return {
      success: false,
      message: "城市标准数据为空，请先上传城市数据",
    };
  }

  // 匹配佛山的数据（city_name 包含"佛山"或为空时取第一条）
  const cityData =
    cityRows.find(
      (r) => r.city_name && r.city_name.includes("佛山") && r.year === year
    ) ??
    cityRows.find((r) => r.year === year) ??
    cityRows[0];

  const { base_min, base_max, rate } = cityData;

  // Step 4 & 5: 计算每位员工的缴费基数和公司应缴纳金额
  const results = Object.entries(grouped).map(([name, data]) => {
    const avg_salary = data.total / data.count;

    // 确定缴费基数
    let contribution_base: number;
    if (avg_salary < base_min) {
      contribution_base = base_min;
    } else if (avg_salary > base_max) {
      contribution_base = base_max;
    } else {
      contribution_base = avg_salary;
    }

    const company_fee = contribution_base * rate;

    return {
      employee_name: name,
      avg_salary: Math.round(avg_salary * 100) / 100,
      contribution_base: Math.round(contribution_base * 100) / 100,
      company_fee: Math.round(company_fee * 100) / 100,
    };
  });

  // Step 6: 清空 results 表，再批量插入
  const { error: deleteError } = await supabase
    .from("results")
    .delete()
    .neq("id", 0); // 删除所有行

  if (deleteError) throw new Error(`清空结果表失败: ${deleteError.message}`);

  const { error: insertError } = await supabase
    .from("results")
    .insert(results);

  if (insertError) throw new Error(`写入结果失败: ${insertError.message}`);

  return {
    success: true,
    message: `计算完成！共处理 ${results.length} 名员工的数据`,
  };
}
