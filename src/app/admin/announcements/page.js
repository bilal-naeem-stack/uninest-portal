"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/fetcher";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const noticeSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  message: z.string().min(5, "Message must be at least 5 characters"),
  targetRole: z.enum(["all", "teacher", "student"]),
});

export default function AdminAnnouncementsPage() {
  const queryClient = useQueryClient();

  const { data: meData } = useQuery({
    queryKey: ["auth-me"],
    queryFn: () => apiFetch("/api/auth/me"),
  });

  const { data: listData, isLoading } = useQuery({
    queryKey: ["all-announcements"],
    queryFn: () => apiFetch("/api/announcements"),
  });

  const announcements = listData?.announcements || [];

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(noticeSchema),
    defaultValues: {
      title: "",
      message: "",
      targetRole: "all",
    },
  });

  const createMutation = useMutation({
    mutationFn: (values) =>
      apiFetch("/api/announcements", {
        method: "POST",
        body: JSON.stringify({
          ...values,
          createdBy: meData?.user?.id,
        }),
      }),
    onSuccess: () => {
      reset();
      queryClient.invalidateQueries({ queryKey: ["all-announcements"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) =>
      apiFetch(`/api/announcements?id=${id}`, { method: "DELETE" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["all-announcements"] });
    },
  });

  return (
    <main className="w-full max-w-5xl mx-auto p-3 sm:p-6 space-y-5 sm:space-y-6">
      <Card>
        <CardHeader className="p-4 sm:p-6">
          <CardTitle className="text-base sm:text-lg">
            Broadcast University Notice / Announcement
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 pt-0 sm:p-6 sm:pt-0">
          <form
            onSubmit={handleSubmit((data) => createMutation.mutate(data))}
            className="grid grid-cols-1 md:grid-cols-3 gap-4"
          >
            <div className="md:col-span-2 space-y-1.5">
              <Label>Notice Title</Label>
              <Input
                placeholder="e.g. Mid-Term Examination Schedule Fall 2026"
                {...register("title")}
              />
              {errors.title && (
                <p className="text-xs text-red-500">{errors.title.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label>Target Audience</Label>
              <select
                {...register("targetRole")}
                className="w-full h-9 px-3 rounded-md border border-slate-300 bg-white text-sm text-slate-800"
              >
                <option value="all">Everyone (Students &amp; Faculty)</option>
                <option value="student">Students Only</option>
                <option value="teacher">Faculty Only</option>
              </select>
            </div>

            <div className="md:col-span-3 space-y-1.5">
              <Label>Announcement Details</Label>
              <Input
                placeholder="Write complete notice details..."
                {...register("message")}
              />
              {errors.message && (
                <p className="text-xs text-red-500">{errors.message.message}</p>
              )}
            </div>

            <div className="md:col-span-3 flex justify-end">
              <Button
                type="submit"
                className="w-full sm:w-auto"
                disabled={createMutation.isPending}
              >
                {createMutation.isPending ? "Posting..." : "Post Announcement"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="p-4 sm:p-6">
          <CardTitle className="text-base sm:text-lg">
            Active Notices ({announcements.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 pt-0 sm:p-6 sm:pt-0 space-y-3">
          {isLoading ? (
            <p className="text-sm text-slate-500">Loading notices...</p>
          ) : announcements.length === 0 ? (
            <p className="text-sm text-slate-500">No notices posted yet.</p>
          ) : (
            announcements.map((item) => (
              <div
                key={item._id}
                className="p-4 border rounded-lg bg-slate-50 flex flex-col sm:flex-row justify-between items-start gap-3 sm:gap-4"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <h3 className="font-bold text-slate-800 break-words">
                      {item.title}
                    </h3>
                    <Badge variant="secondary">
                      {item.targetRole.toUpperCase()}
                    </Badge>
                  </div>
                  <p className="text-sm text-slate-600 break-words">
                    {item.message}
                  </p>
                  <p className="text-xs text-slate-400 mt-2">
                    Posted on {new Date(item.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <Button
                  variant="destructive"
                  size="sm"
                  className="w-full sm:w-auto shrink-0"
                  onClick={() => deleteMutation.mutate(item._id)}
                >
                  Delete
                </Button>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </main>
  );
}