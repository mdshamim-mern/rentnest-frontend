"use client";
import Pagination, { usePagination } from "@/components/shared/Pagination";
import CollectionFilters from "@/components/dashboard/CollectionFilters";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { axiosInstance } from "@/lib/api/axiosInstance";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { PlusCircle, Edit, Trash2, Star } from "lucide-react";
import toast from "react-hot-toast";
import { useAuthStore } from "@/lib/store/authStore";

export default function LandlordPropertiesPage() {
  const [properties, setProperties] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const user = useAuthStore((state: any) => state.user);

  useEffect(() => {
    if (user?.id) {
      fetchProperties();
    }
  }, [user?.id]);

  const fetchProperties = async () => {
    try {
      setIsLoading(true);
      const response = await axiosInstance.get(`/properties?landlordId=${user.id}`);
      if (response.data.success) {
        setProperties(response.data.data);
      }
    } catch {
      toast.error("Failed to fetch properties");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this property?")) return;
    try {
      const response = await axiosInstance.delete(`/properties/${id}`);
      if (response.data.success) {
        toast.success("Property deleted successfully");
        setProperties((prev) => prev.filter((p) => p.id !== id));
      }
    } catch {
      toast.error("Failed to delete property");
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
      `${item.title} ${item.location}`.toLowerCase().includes(search.trim().toLowerCase())
  );
  const paging = usePagination([...filteredRecords].reverse(), JSON.stringify([search, filter]));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">My Properties</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Manage your property listings.</p>
        </div>
        <Link href="/dashboard/landlord/properties/new">
          <Button className="bg-teal-700 hover:bg-teal-800 text-white shadow-md shadow-teal-900/15 rounded-xl">
            <PlusCircle className="w-5 h-5 mr-2" />
            Add Property
          </Button>
        </Link>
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
                  <TableHead className="font-semibold">Location</TableHead>
                  <TableHead className="font-semibold">Category</TableHead>
                  <TableHead className="font-semibold">Rating</TableHead>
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
                        <TableCell><Skeleton className="h-6 w-24" /></TableCell>
                        <TableCell><Skeleton className="h-6 w-16" /></TableCell>
                        <TableCell><Skeleton className="h-6 w-20" /></TableCell>
                        <TableCell className="text-right"><Skeleton className="h-8 w-24 ml-auto" /></TableCell>
                      </TableRow>
                    ))
                ) : filteredRecords.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-16 text-slate-500">
                      No properties match this search.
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
                      <TableCell className="text-slate-600 dark:text-slate-300">{property.location}</TableCell>
                      <TableCell className="text-slate-600 dark:text-slate-300">
                        <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-teal-50 text-teal-800 dark:bg-teal-950/70 dark:text-teal-300">
                          {property.category?.name || "Property"}
                        </span>
                      </TableCell>
                      <TableCell>
                        {property.averageRating ? (
                          <div className="flex items-center gap-1 bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 w-fit px-2 py-0.5 rounded-full border border-amber-200/70 dark:border-amber-800">
                            <Star className="w-3 h-3 fill-amber-500" />
                            <span className="text-xs font-bold">{Number(property.averageRating).toFixed(1)}</span>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">N/A</span>
                        )}
                      </TableCell>
                      <TableCell className="text-teal-700 dark:text-teal-300 font-bold">
                        ${Number(property.price).toLocaleString()}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            aria-label={`Edit ${property.title}`}
                            onClick={() => router.push(`/dashboard/landlord/properties/edit/${property.id}`)}
                            size="icon"
                            variant="outline"
                            className="h-9 w-9 border-teal-200 dark:border-teal-800 text-teal-700 dark:text-teal-300 hover:bg-teal-50 dark:hover:bg-teal-950/60"
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            aria-label={`Delete ${property.title}`}
                            onClick={() => handleDelete(property.id)}
                            size="icon"
                            variant="outline"
                            className="h-9 w-9 border-rose-200 dark:border-rose-900 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/60"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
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
