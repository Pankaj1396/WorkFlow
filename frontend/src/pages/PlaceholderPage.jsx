import { useLocation } from "react-router-dom";

const PlaceholderPage = () => {
  const location = useLocation();

  const pageName =
    {
      "/projects": "Projects",
      "/tasks": "My Tasks",
      "/team": "Team",
      "/settings": "Settings",
    }[location.pathname] || "Page";

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-8">
      <h1 className="text-2xl font-bold text-gray-900">{pageName}</h1>

      <p className="mt-2 text-gray-500">
        The {pageName.toLowerCase()} module will be developed in an upcoming
        stage.
      </p>
    </div>
  );
};

export default PlaceholderPage;
