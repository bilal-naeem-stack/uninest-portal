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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const formSchema = z.object({
  courseId: z.string().min(1, "Please select a course"),
  title: z.string().min(3, "Title must be at least 3 characters"),
  description: z.string().optional(),
  deadline: z.string().min(1, "Deadline date is required"),
  totalMarks: z.coerce
    .number()
    .min(1, "Marks must be at least 1")
    .max(100, "Max marks 100"),
});

export default function TeacherAssignmentsPage() {
  const queryClient = useQueryClient();

  const { data: meData, isLoading: meLoading } = useQuery({
    queryKey: ["auth-me"],
    queryFn: () => apiFetch("/api/auth/me"),
  });

  const teacher = meData?.user;

  const { data: coursesData } = useQuery({
    queryKey: ["teacher-courses", teacher?.id],
    queryFn: () => apiFetch(`/api/courses?teacherId=${teacher.id}`),
    enabled: !!teacher?.id,
  });

  const { data: assignmentsData, isLoading: listLoading } = useQuery({
    queryKey: ["teacher-assignments", teacher?.id],
    queryFn: () => apiFetch(`/api/assignments?teacherId=${teacher.id}`),
    enabled: !!teacher?.id,
  });

  const courses = coursesData?.courses || [];
  const assignments = assignmentsData?.assignments || [];

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      courseId: "",
      title: "",
      description: "",
      deadline: "",
      totalMarks: 10,
    },
  });

  const createMutation = useMutation({
    mutationFn: (values) =>
      apiFetch("/api/assignments", {
        method: "POST",
        body: JSON.stringify({ ...values, teacherId: teacher.id }),
      }),
    onSuccess: () => {
      reset();
      queryClient.invalidateQueries({
        queryKey: ["teacher-assignments", teacher?.id],
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) =>
      apiFetch(`/api/assignments?id=${id}`, { method: "DELETE" }),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["teacher-assignments", teacher?.id],
      });
    },
  });

  if (meLoading) {
    return <div className="p-8 text-slate-600">Loading Faculty Portal...</div>;
  }

  return (
    <main className="max-w-5xl mx-auto p-6 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Create &amp; Publish New Assignment</CardTitle>
        </CardHeader>
        <CardContent>
          {createMutation.isError && (
            <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-600 text-sm border border-red-200">
              {createMutation.error.message}
            </div>
          )}

          {createMutation.isSuccess && (
            <div className="mb-4 p-3 rounded-lg bg-green-50 text-green-700 text-sm border border-green-200">
              Assignment published successfully!
            </div>
          )}

          <form
            onSubmit={handleSubmit((data) => createMutation.mutate(data))}
            className="grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            <div className="space-y-1.5">
              <Label>Select Course</Label>
              <select
                {...register("courseId")}
                className="w-full h-9 px-3 rounded-md border border-slate-300 bg-white text-sm text-slate-800"
              >
                <option value="">-- Choose Assigned Course --</option>
                {courses.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.courseCode} — {c.title}
                  </option>
                ))}
              </select>
              {errors.courseId && (
                <p className="text-xs text-red-500">
                  {errors.courseId.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label>Assignment Title</Label>
              <Input
                placeholder="e.g. Assignment 1: ER Diagram"
                {...register("title")}
              />
              {errors.title && (
                <p className="text-xs text-red-500">{errors.title.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label>Submission Deadline</Label>
              <Input type="date" {...register("deadline")} />
              {errors.deadline && (
                <p className="text-xs text-red-500">
                  {errors.deadline.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label>Total Marks</Label>
              <Input type="number" {...register("totalMarks")} />
              {errors.totalMarks && (
                <p className="text-xs text-red-500">
                  {errors.totalMarks.message}
                </p>
              )}
            </div>

            <div className="md:col-span-2 space-y-1.5">
              <Label>Instructions / Description (Optional)</Label>
              <Input
                placeholder="Write submission guidelines or topic details..."
                {...register("description")}
              />
            </div>

            <div className="md:col-span-2 flex justify-end">
              <Button type="submit" disabled={createMutation.isPending}>
                {createMutation.isPending
                  ? "Publishing..."
                  : "Publish Assignment"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Published Assignments ({assignments.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {listLoading ? (
            <p className="text-sm text-slate-500">Loading assignments...</p>
          ) : assignments.length === 0 ? (
            <p className="text-sm text-slate-500">
              No assignments published yet.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Course</TableHead>
                  <TableHead>Title</TableHead>
                  <TableHead>Deadline</TableHead>
                  <TableHead>Marks</TableHead>
                  <TableHead>Submissions</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {assignments.map((item) => (
                  <TableRow key={item._id}>
                    <TableCell className="font-semibold text-indigo-600">
                      {item.courseId?.courseCode}
                    </TableCell>
                    <TableCell>
                      <p className="font-medium">{item.title}</p>
                      {item.description && (
                        <p className="text-xs text-slate-500">
                          {item.description}
                        </p>
                      )}
                    </TableCell>
                    <TableCell>
                      {new Date(item.deadline).toLocaleDateString()}
                    </TableCell>
                    <TableCell>{item.totalMarks}</TableCell>
                    <TableCell>
                      <Badge variant="secondary">
                        {item.submissions?.length || 0} Submitted
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => {
                          if (confirm("Delete this assignment?")) {
                            deleteMutation.mutate(item._id);
                          }
                        }}
                      >
                        Delete
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </main>
  );
}