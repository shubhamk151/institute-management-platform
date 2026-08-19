import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import { BriefcaseBusiness, MapPin } from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchJobsQuery } from "../api/queryFns";
import { queryKeys } from "../api/queryKeys";
import { selectStudentId } from "../store/slices/authSlice";
import { Link } from "react-router-dom";

export default function Jobs() {
  const queryClient = useQueryClient();
  const studentId = useSelector(selectStudentId);
  const [searchParams] = useSearchParams();
  const [brokenLogos, setBrokenLogos] = useState(new Set());
  const query = (searchParams.get("q") || "").trim().toLowerCase();

  const {
    data: jobList = [],
    isLoading,
    isFetching,
  } = useQuery({
    queryKey: queryKeys.jobs,
    queryFn: fetchJobsQuery,
  });

  const loading = isLoading || isFetching;

  useEffect(() => {
    const handleStorage = () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.jobs });
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, [studentId, queryClient]);

  const handleLogoError = (id) => {
    setBrokenLogos((prev) => new Set(prev).add(id));
  };
  const filteredJobs = jobList.filter((job) => {
    if (!query) return true;

    return [job.position, job.company, job.location, job.salary].some((field) =>
      String(field ?? "")
        .toLowerCase()
        .includes(query),
    );
  });

  return (
    <section className="bg-[#e8ebf0] rounded-xl border border-gray-200 p-4 md:p-6 space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">
            Explore Job Openings
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Discover the best opportunities from industry leaders around the
            globe.
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {loading && (
          <div className="bg-white border border-dashed border-slate-300 rounded-xl px-5 py-6 text-sm text-slate-500">
            Loading jobs...
          </div>
        )}

        {!loading && !jobList.length && (
          <div className="bg-white border border-dashed border-slate-300 rounded-xl px-5 py-6 text-sm text-slate-500">
            No jobs available right now. New openings added by admin will appear
            here.
          </div>
        )}

        {!loading && jobList.length > 0 && filteredJobs.length === 0 && (
          <div className="bg-white border border-dashed border-slate-300 rounded-xl px-5 py-6 text-sm text-slate-500">
            No jobs match your search.
          </div>
        )}

        {filteredJobs.map((job) => {
          return (
            <article
              key={job.id}
              className="bg-white border border-slate-200 rounded-xl py-3 px-4 md:px-5 flex flex-col md:flex-row md:items-center md:justify-between gap-3"
            >
              <Link
                to={`/jobs/${job.id}`}
                className="flex items-start gap-4 group"
                style={{ textDecoration: "none" }}
              >
                {job.logo && !brokenLogos.has(job.id) ? (
                  <img
                    src={job.logo}
                    alt={job.company}
                    className="w-10 h-10 rounded-lg object-contain border border-slate-100 shrink-0 bg-white"
                    onError={() => handleLogoError(job.id)}
                  />
                ) : (
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-700 to-purple-900 text-white flex items-center justify-center shrink-0">
                    <BriefcaseBusiness size={18} />
                  </div>
                )}

                <div>
                  <h3 className="text-base font-bold text-slate-800 group-hover:underline">
                    {job.position}
                  </h3>
                  <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1.5">
                      <BriefcaseBusiness size={12} />
                      {job.company}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin size={12} />
                      {job.location}
                    </span>
                    {job.salary && (
                      <span className="inline-flex items-center gap-1.5 text-green-600 font-medium">
                        {job.salary}
                      </span>
                    )}
                  </div>
                </div>
              </Link>

              <div className="flex items-center gap-3 self-end md:self-auto">
                <Link
                  to={`/jobs/${job.id}`}
                  className="text-white text-sm font-semibold px-5 py-2 rounded-lg transition-colors bg-red-600 hover:bg-red-700"
                  style={{ textDecoration: "none" }}
                >
                  View More
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
