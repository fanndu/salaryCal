import Link from "next/link";

interface NavCardProps {
  title: string;
  description: string;
  href: string;
}

export default function NavCard({ title, description, href }: NavCardProps) {
  return (
    <Link href={href}>
      <div className="group rounded-xl border border-gray-200 bg-white p-8 shadow-sm transition-all hover:shadow-md hover:border-blue-300 cursor-pointer">
        <h2 className="text-xl font-semibold text-gray-800 mb-2 group-hover:text-blue-600">
          {title}
        </h2>
        <p className="text-gray-500 text-sm">{description}</p>
      </div>
    </Link>
  );
}
