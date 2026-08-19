import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { fetchJobsQuery } from "../api/queryFns";
import { queryKeys } from "../api/queryKeys";
import { BriefcaseBusiness, MapPin } from "lucide-react";

export default function JobDetail() {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const { data: jobList = [], isLoading } = useQuery({
    queryKey: queryKeys.jobs,
    queryFn: fetchJobsQuery,
  });
  // Remove local state for 'applied', derive it from studentId and jobId

  const job = jobList.find((j) => String(j.id) === String(jobId));

  if (isLoading) {
    return (
      <div className="bg-white border border-dashed border-slate-300 rounded-xl px-5 py-6 text-sm text-slate-500">
        Loading job details...
      </div>
    );
  }

  if (!job) {
    return (
      <div className="bg-white border border-dashed border-slate-300 rounded-xl px-5 py-6 text-sm text-slate-500">
        Job not found.
        <button
          className="ml-2 text-red-600 hover:underline"
          onClick={() => navigate(-1)}
        >
          Go Back
        </button>
      </div>
    );
  }

  return (
    <>
      <button
        className=" cursor-pointer mb-4 text-red-600 hover:underline text-sm self-start"
        onClick={() => navigate(-1)}
      >
        ← Back to Jobs
      </button>
      <section>
        <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-8 flex flex-col gap-6">
          <div className="flex flex-col md:flex-row md:items-center gap-6 border-b pb-6 md:gap-0 md:flex-nowrap">
            {/* Logo */}
            {job.logo ? (
              <img
                src={job.logo}
                alt={job.company}
                className="w-20 h-20 rounded-xl object-contain border border-slate-100 bg-white shadow mr-0 md:mr-6"
              />
            ) : (
              <div className="w-20 h-20 rounded-xl bg-gradient-to-br from-purple-700 to-purple-900 text-white flex items-center justify-center shadow mr-0 md:mr-6">
                <BriefcaseBusiness size={32} />
              </div>
            )}
            {/* Main Info and Button Row */}
            <div className="flex-1 flex flex-col">
              <div className="flex flex-col md:flex-row md:items-center w-full">
                <div className="flex-1">
                  <h2 className="text-3xl font-bold text-slate-900 mb-1">
                    {job.position}
                  </h2>
                  <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-base text-slate-600 mb-2">
                    <span className="inline-flex items-center gap-1.5">
                      <BriefcaseBusiness size={16} />
                      {job.company}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin size={16} />
                      {job.location}
                    </span>
                    {job.salary && (
                      <span className="inline-flex items-center gap-1.5 text-green-600 font-semibold">
                        {job.salary}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <h3 className="text-lg font-semibold text-slate-800 mb-2">
                Job Description
              </h3>
              <p className="text-slate-700 whitespace-pre-line">
                {job.description || "No description provided."}
              </p>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-slate-800 mb-2">
                Requirements
              </h3>
              <p className="text-slate-700 whitespace-pre-line">
                {job.requirements || "Not specified."}
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8"></div>
          <div>
            <h3 className="text-lg font-semibold text-slate-800 mb-2">
              Application Link
            </h3>
            {job.jobURL ? (
              <a
                href={job.jobURL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline break-all"
              >
                {job.jobURL}
              </a>
            ) : (
              <span className="text-slate-500">Not available</span>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
