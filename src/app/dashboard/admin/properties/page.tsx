"use client";
import Pagination, { usePagination } from "@/components/shared/Pagination";
import CollectionFilters from "@/components/dashboard/CollectionFilters";
import { useEffect, useState } from "react";
import { axiosInstance } from "@/lib/api/axiosInstance";
import { Property } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Eye } from "lucide-react";
import toast from "react-hot-toast";
import ReviewModerationModal from "@/components/dashboard/admin/ReviewModerationModal";

export default function AdminPropertiesPage() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedPropertyId, setSelectedPropertyId] = useState<string | null>(null);

  useEffect(() => {
    fetchProperties();
  }, []);

  const fetchProperties = async () => {
    try {
      setIsLoading(true);
      const response = await axiosInstance.get("/properties");
      if (response.data.success) {
        setProperties(response.data.data);
      }
    } catch {
      toast.error("Failed to fetch properties");
    } finally {
      setIsLoading(false);
    }
  };

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const filterOptions = Array.from(new Set(properties.map((item) => item.propertyType).filter(Boolean))).map(
    (value) => ({ value: String(value), label: String(value) })
  );
  const filteredRecords = properties.filter(
    (item) =>
      (filter === "all" || item.propertyType === filter) &&
      `${item.title} ${item.location} ${item.landlord?.name || ""}`
        .toLowerCase()
        .includes(search.trim().toLowerCase())
  );
  const paging = usePagination(filteredRecords, JSON.stringify([search, filter]));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
          Platform Properties
        </h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">
          View all properties listed across the platform.
        </p>
      </div>

      <CollectionFilters
        search={search}
        onSearch={setSearch}
        value={filter}
        onValue={setFilter}
        options={filterOptions}
        count={filteredRecords.length}
      />

      <Card className="bg-white/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 shadow-sm rounded-3xl overflow-hidden">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="font-semibold">Property</TableHead>
                  <TableHead className="font-semibold">Landlord</TableHead>
                  <TableHead className="font-semibold">Location</TableHead>
                  <TableHead className="font-semibold">Category</TableHead>
                  <TableHead className="font-semibold">Price</TableHead>
                  <TableHead className="font-semibold text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  Array(5)
                    .fill(0)
                    .map((_, i) => (
                      <TableRow key={i}>
                        <TableCell><Skeleton className="h-10 w-52" /></TableCell>
                        <TableCell><Skeleton className="h-6 w-32" /></TableCell>
                        <TableCell><Skeleton className="h-6 w-32" /></TableCell>
                        <TableCell><Skeleton className="h-6 w-24" /></TableCell>
                        <TableCell><Skeleton className="h-6 w-16" /></TableCell>
                        <TableCell className="text-right"><Skeleton className="h-8 w-24 ml-auto" /></TableCell>
                      </TableRow>
                    ))
                ) : filteredRecords.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-16 text-slate-500">
                      No properties exist on the platform.
                    </TableCell>
                  </TableRow>
                ) : (
                  paging.items.map((property) => (
                    <TableRow key={property.id} className="transition-colors">
                      <TableCell className="font-medium text-slate-900 dark:text-slate-100">
                        <div className="flex items-center gap-3 min-w-[200px]">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={property.image || "/property-placeholder.svg"}
                            alt={property.title}
                            onError={(e) => {
                              if (!e.currentTarget.src.endsWith("/property-placeholder.svg")) {
                                e.currentTarget.src = "/property-placeholder.svg";
                              }
                            }}
                            className="h-11 w-14 rounded-lg object-cover shrink-0 border border-slate-200 dark:border-slate-700 bg-slate-100"
                          />
                          <span className="line-clamp-2">{property.title}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-slate-600 dark:text-slate-300">{property.landlord?.name}</TableCell>
                      <TableCell className="text-slate-600 dark:text-slate-300">{property.location}</TableCell>
                      <TableCell>
                        <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-teal-50 text-teal-800 dark:bg-teal-950/70 dark:text-teal-300">
                          {property.category?.name || "Property"}
                        </span>
                      </TableCell>
                      <TableCell className="font-bold text-teal-700 dark:text-teal-300">
                        ${Number(property.price).toLocaleString()}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          onClick={() => setSelectedPropertyId(property.id)}
                          variant="outline"
                          size="sm"
                          className="bg-white dark:bg-slate-900 hover:bg-teal-50 dark:hover:bg-teal-950/60 text-teal-700 dark:text-teal-300 border-teal-200 dark:border-teal-800 rounded-xl"
                        >
                          <Eye className="w-4 h-4 mr-2" /> Reviews
                        </Button>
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

      <ReviewModerationModal
        propertyId={selectedPropertyId}
        isOpen={!!selectedPropertyId}
        onClose={() => setSelectedPropertyId(null)}
      />
    </div>
  );
}
