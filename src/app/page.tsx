import NavCard from "@/components/NavCard";

export default function Home() {
  return (
    <div className="flex flex-1 items-center justify-center">
      <div className="w-full max-w-2xl px-4">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-gray-900">五险一金计算器</h1>
          <p className="mt-2 text-gray-500">
            上传工资数据，自动计算公司应缴纳的社保公积金费用
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <NavCard
            title="数据上传"
            description="上传城市社保标准和员工工资 Excel 数据，执行计算"
            href="/upload"
          />
          <NavCard
            title="结果查询"
            description="查看所有员工的五险一金计算结果"
            href="/results"
          />
        </div>
      </div>
    </div>
  );
}
