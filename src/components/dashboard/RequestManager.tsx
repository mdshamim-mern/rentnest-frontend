"use client";
import Pagination, { usePagination } from "@/components/shared/Pagination";
import CollectionFilters from "@/components/dashboard/CollectionFilters";
import { useEffect, useState } from "react";
import { axiosInstance } from "@/lib/api/axiosInstance";
import { RentalRequest } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Check, X, Loader2 } from "lucide-react";
import toast from "react-hot-toast";

export default function RequestManager({ initialTab = "rental" }: { initialTab?: "rental" | "tour" }) {
  const [activeTab, setActiveTab] = useState<"rental" | "tour">(initialTab);
  const [requests, setRequests] = useState<RentalRequest[]>([]);
  const [tourRequests, setTourRequests] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      setIsLoading(true);
      const response = await axiosInstance.get("/landlord/requests");
      const reqData = response.data;
      if (Array.isArray(reqData)) setRequests(reqData);
      else if (reqData?.data && Array.isArray(reqData.data)) setRequests(reqData.data);
      else if (reqData?.requests && Array.isArray(reqData.requests)) setRequests(reqData.requests);

      const tourResponse = await axiosInstance.get("/landlord/tour-requests");
      const tourData = tourResponse.data;
      if (Array.isArray(tourData)) setTourRequests(tourData);
      else if (tourData?.data && Array.isArray(tourData.data)) setTourRequests(tourData.data);
      else if (tourData?.requests && Array.isArray(tourData.requests)) setTourRequests(tourData.requests);
    } catch {
      toast.error("Failed to fetch requests");
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateStatus = async (id: string, status: "APPROVED" | "REJECTED") => {
    try {
      setProcessingId(id);
      setRequests((current) => current.map((req) => (req.id === id ? { ...req, status } : req)));
      const response = await axiosInstance.patch(`/landlord/requests/${id}`, { status });
      if (response.data?.success || response.status === 200) {
        toast.success(`Request ${status.toLowerCase()} successfully`);
      }
    } catch {
      toast.error("Failed to update status");
      fetchRequests();
    } finally {
      setProcessingId(null);
    }
  };

  const handleUpdateTourStatus = async (id: string, status: "APPROVED" | "REJECTED") => {
    try {
      setProcessingId(id);
      setTourRequests((current) => current.map((req) => (req.id === id ? { ...req, status } : req)));
      const response = await axiosInstance.patch(`/landlord/tour-requests/${id}`, { status });
      if (response.data?.success || response.status === 200) {
        toast.success(`Tour request ${status.toLowerCase()} successfully`);
      }
    } catch {
      toast.error("Failed to update tour status");
      fetchRequests();
    } finally {
      setProcessingId(null);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "PENDING":
        return "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800";
      case "APPROVED":
        return "bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-950/60 dark:text-teal-300 dark:border-teal-800";
      case "REJECTED":
        return "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800";
      case "ACTIVE":
        return "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800";
      default:
        return "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700";
    }
  };

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const matchRecord = (item: { status: string; property?: { title?: string }; tenant?: { name?: string } }) =>
    (filter === "all" || item.status === filter) &&
    `${item.property?.title || ""} ${item.tenant?.name || ""}`
      .toLowerCase()
      .includes(search.trim().toLowerCase());
  const filteredRentals = requests.filter(matchRecord);
  const filteredTours = tourRequests.filter(matchRecord);
  const paging = usePagination(
    activeTab === "rental" ? filteredRentals : filteredTours,
    JSON.stringify([activeTab, search, filter])
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
          Requests Management
        </h1>
        <p className="text-slate-500 dark:text-slate-400 mt-2">
          Review and manage rental and tour requests from tenants.
        </p>
      </div>

      <div className="flex flex-wrap gap-3 mb-4">
        <Button
          variant={activeTab === "rental" ? "default" : "outline"}
          onClick={() => setActiveTab("rental")}
          className={
            activeTab === "rental"
              ? "bg-teal-700 hover:bg-teal-800 text-white shadow-md rounded-xl"
              : "text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 rounded-xl"
          }
        >
          Rental Requests
        </Button>
        <Button
          variant={activeTab === "tour" ? "default" : "outline"}
          onClick={() => setActiveTab("tour")}
          className={
            activeTab === "tour"
              ? "bg-teal-700 hover:bg-teal-800 text-white shadow-md rounded-xl"
              : "text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 rounded-xl"
          }
        >
          Tour Requests
        </Button>
      </div>

      <CollectionFilters
        search={search}
        onSearch={setSearch}
        value={filter}
        onValue={setFilter}
        options={["PENDING", "APPROVED", "REJECTED", "ACTIVE", "COMPLETED"].map((value) => ({
          value,
          label: value,
        }))}
        count={activeTab === "rental" ? filteredRentals.length : filteredTours.length}
      />

      <Card className="bg-white/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 shadow-sm rounded-3xl overflow-hidden">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="font-semibold">Property</TableHead>
                  <TableHead className="font-semibold">Tenant</TableHead>
                  <TableHead className="font-semibold">Dates</TableHead>
                  <TableHead className="font-semibold">Status</TableHead>
                  <TableHead className="font-semibold text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  Array(5)
                    .fill(0)
                    .map((_, i) => (
                      <TableRow key={i}>
                        <TableCell><Skeleton className="h-6 w-32" /></TableCell>
                        <TableCell><Skeleton className="h-6 w-24" /></TableCell>
                        <TableCell><Skeleton className="h-6 w-40" /></TableCell>
                        <TableCell><Skeleton className="h-6 w-24" /></TableCell>
                        <TableCell className="text-right"><Skeleton className="h-8 w-32 ml-auto" /></TableCell>
                      </TableRow>
                    ))
                ) : activeTab === "rental" ? (
                  filteredRentals.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-16 text-slate-500">
                        No rental requests received yet.
                      </TableCell>
                    </TableRow>
                  ) : (
                    paging.items.map((request) => (
                      <TableRow key={request.id} className="transition-colors">
                        <TableCell className="font-medium text-slate-900 dark:text-slate-100">
                          {request.property?.title || "Unknown Property"}
                        </TableCell>
                        <TableCell className="text-slate-600 dark:text-slate-300">
                          {request.tenant?.name || "Unknown"}
                        </TableCell>
                        <TableCell className="text-slate-600 dark:text-slate-300">
                          {new Date(request.startDate).toLocaleDateString()} –{" "}
                          {new Date(request.endDate).toLocaleDateString()}
                        </TableCell>
                        <TableCell>
                          <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getStatusColor(request.status)}`}>
                            {request.status}
                          </span>
                        </TableCell>
                        <TableCell className="text-right">
                          {request.status === "PENDING" ? (
                            <div className="flex justify-end gap-2">
                              <Button
                                size="sm"
                                onClick={() => handleUpdateStatus(request.id, "APPROVED")}
                                disabled={processingId !== null}
                                className="bg-teal-700 hover:bg-teal-800 text-white rounded-xl"
                              >
                                {processingId === request.id ? (
                                  <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                  <Check className="h-4 w-4 mr-1" />
                                )}
                                Approve
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => handleUpdateStatus(request.id, "REJECTED")}
                                disabled={processingId !== null}
                                className="rounded-xl"
                              >
                                {processingId === request.id ? (
                                  <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                  <X className="h-4 w-4 mr-1" />
                                )}
                                Reject
                              </Button>
                            </div>
                          ) : (
                            <span className="text-sm text-slate-400 font-medium">Processed</span>
                          )}
                        </TableCell>
                      </TableRow>
                    ))
                  )
                ) : filteredTours.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-16 text-slate-500">
                      No tour requests received yet.
                    </TableCell>
                  </TableRow>
                ) : (
                  paging.items.map((request) => (
                    <TableRow key={request.id} className="transition-colors">
                      <TableCell className="font-medium text-slate-900 dark:text-slate-100">
                        {request.property?.title || "Unknown Property"}
                      </TableCell>
                      <TableCell className="text-slate-600 dark:text-slate-300">
                        {request.tenant?.name || "Unknown"}
                      </TableCell>
                      <TableCell className="text-slate-600 dark:text-slate-300">
                        {request.date ? new Date(request.date).toLocaleDateString() : "N/A"}{" "}
                        {request.time && `at ${request.time}`}
                      </TableCell>
                      <TableCell>
                        <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getStatusColor(request.status)}`}>
                          {request.status}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        {request.status === "PENDING" ? (
                          <div className="flex justify-end gap-2">
                            <Button
                              size="sm"
                              onClick={() => handleUpdateTourStatus(request.id, "APPROVED")}
                              disabled={processingId !== null}
                              className="bg-teal-700 hover:bg-teal-800 text-white rounded-xl"
                            >
                              {processingId === request.id ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <Check className="h-4 w-4 mr-1" />
                              )}
                              Approve
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => handleUpdateTourStatus(request.id, "REJECTED")}
                              disabled={processingId !== null}
                              className="rounded-xl"
                            >
                              {processingId === request.id ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <X className="h-4 w-4 mr-1" />
                              )}
                              Reject
                            </Button>
                          </div>
                        ) : (
                          <span className="text-sm text-slate-400 font-medium">Processed</span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
        {!isLoading && <Pagination {...paging} />}
      </Card>
    </div>
  );
}
