const StatCard = ({ title, value, subtitle, icon: Icon, iconColor }) => {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-gray-500">{title}</p>

        {Icon && (
          <div
            className={`rounded-lg p-2 ${iconColor || "bg-blue-50 text-blue-600"}`}
          >
            <Icon size={20} />
          </div>
        )}
      </div>

      <h2 className="mt-4 text-3xl font-bold text-gray-900">{value ?? 0}</h2>

      {subtitle && <p className="mt-1 text-xs text-gray-500">{subtitle}</p>}
    </div>
  );
};

export default StatCard;
