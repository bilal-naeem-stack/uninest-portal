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

const feeFormSchema = z.object({
  studentId: z.string().min(1, "Select a student"),
  challanNo: z.string().min(3, "Enter valid challan number"),
  semester: z.coerce.number().min(1).max(8),
  amount: z.coerce.number().min(100, "Enter valid amount"),
  dueDate: z.string().min(1, "Due date is required"),
});

export default function AdminFeesPage() {
  const queryClient = useQueryClient();

  const { data: studentsData } = useQuery({
    queryKey: ["students-list"],
    queryFn: () => apiFetch("/api/users?role=student"),
  });

  const { data: feesData, isLoading } = useQuery({
    queryKey: ["all-fees"],
    queryFn: () => apiFetch("/api/fees"),
  });

  const students = studentsData?.users || [];
  const fees = feesData?.fees || [];

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(feeFormSchema),
    defaultValues: {
      studentId: "",
      challanNo: `CH-${Math.floor(10000 + Math.random() * 90000)}`,
      semester: 1,
      amount: 45000,
      dueDate: "",
    },
  });

  const createMutation = useMutation({
    mutationFn: (values) =>
      apiFetch("/api/fees", {
        method: "POST",
        body: JSON.stringify(values),
      }),
    onSuccess: () => {
      reset({
        studentId: "",
        challanNo: `CH-${Math.floor(10000 + Math.random() * 90000)}`,
        semester: 1,
        amount: 45000,
        dueDate: "",
      });
      queryClient.invalidateQueries({ queryKey: ["all-fees"] });
    },
  });

  const toggleStatusMutation = useMutation({
    mutationFn: ({ id, status }) =>
      apiFetch("/api/fees", {
        method: "PATCH",
        body: JSON.stringify({ id, status }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["all-fees"] });
    },
  });

  return (
    <main className="w-full max-w-5xl mx-auto p-3 sm:p-6 space-y-5 sm:space-y-6">
      <Card>
        <CardHeader className="p-4 sm:p-6">
          <CardTitle className="text-base sm:text-lg">
            Generate Student Fee Challan
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 pt-0 sm:p-6 sm:pt-0">
          {createMutation.isError && (
            <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-600 text-sm border border-red-200">
              {createMutation.error.message}
            </div>
          )}

          {createMutation.isSuccess && (
            <div className="mb-4 p-3 rounded-lg bg-green-50 text-green-700 text-sm border border-green-200">
              Fee Challan generated successfully!
            </div>
          )}

          <form
            onSubmit={handleSubmit((data) => createMutation.mutate(data))}
            className="grid grid-cols-1 md:grid-cols-3 gap-4"
          >
            <div className="space-y-1.5">
              <Label>Select Student</Label>
              <select
                {...register("studentId")}
                className="w-full h-9 px-3 rounded-md border border-slate-300 bg-white text-sm text-slate-800"
              >
                <option value="">-- Choose Student --</option>
                {students.map((s) => (
                  <option key={s._id} value={s._id}>
                    {s.rollOrEmpId} — {s.name}
                  </option>
                ))}
              </select>
              {errors.studentId && (
                <p className="text-xs text-red-500">
                  {errors.studentId.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label>Challan Number</Label>
              <Input {...register("challanNo")} />
              {errors.challanNo && (
                <p className="text-xs text-red-500">
                  {errors.challanNo.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label>Semester</Label>
              <select
                {...register("semester")}
                className="w-full h-9 px-3 rounded-md border border-slate-300 bg-white text-sm text-slate-800"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
                  <option key={sem} value={sem}>
                    Semester {sem}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <Label>Amount (PKR)</Label>
              <Input type="number" {...register("amount")} />
              {errors.amount && (
                <p className="text-xs text-red-500">{errors.amount.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label>Due Date</Label>
              <Input type="date" {...register("dueDate")} />
              {errors.dueDate && (
                <p className="text-xs text-red-500">{errors.dueDate.message}</p>
              )}
            </div>

            <div className="flex items-end">
              <Button
                type="submit"
                className="w-full"
                disabled={createMutation.isPending}
              >
                {createMutation.isPending
                  ? "Generating..."
                  : "Generate Challan"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="p-4 sm:p-6">
          <CardTitle className="text-base sm:text-lg">
            Issued Fee Challans ({fees.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 pt-0 sm:p-6 sm:pt-0">
          {isLoading ? (
            <p className="text-sm text-slate-500">Loading challans...</p>
          ) : fees.length === 0 ? (
            <p className="text-sm text-slate-500">
              No fee challans issued yet.
            </p>
          ) : (
            <div className="w-full overflow-x-auto">
              <Table className="min-w-[680px]">
                <TableHeader>
                  <TableRow>
                    <TableHead>Challan #</TableHead>
                    <TableHead>Student</TableHead>
                    <TableHead>Semester</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Due Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {fees.map((fee) => (
                    <TableRow key={fee._id}>
                      <TableCell className="font-bold text-indigo-600 whitespace-nowrap">
                        {fee.challanNo}
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        <p className="font-medium">{fee.studentId?.name}</p>
                        <p className="text-xs text-slate-500">
                          {fee.studentId?.rollOrEmpId}
                        </p>
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        Sem {fee.semester}
                      </TableCell>
                      <TableCell className="font-semibold whitespace-nowrap">
                        Rs. {fee.amount.toLocaleString()}
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        {new Date(fee.dueDate).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            fee.status === "Paid" ? "default" : "destructive"
                          }
                        >
                          {fee.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right whitespace-nowrap">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            toggleStatusMutation.mutate({
                              id: fee._id,
                              status: fee.status === "Paid" ? "Unpaid" : "Paid",
                            })
                          }
                        >
                          Mark {fee.status === "Paid" ? "Unpaid" : "Paid"}
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </main>
  );
}