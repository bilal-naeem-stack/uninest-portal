"use client";

import { useState, useEffect } from "react";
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

function getGradePreview(total) {
  if (total >= 85) return { grade: "A+", gpa: "4.00" };
  if (total >= 80) return { grade: "A", gpa: "3.70" };
  if (total >= 75) return { grade: "B+", gpa: "3.30" };
  if (total >= 70) return { grade: "B", gpa: "3.00" };
  if (total >= 65) return { grade: "C+", gpa: "2.70" };
  if (total >= 60) return { grade: "C", gpa: "2.30" };
  if (total >= 55) return { grade: "D+", gpa: "2.00" };
  if (total >= 50) return { grade: "D", gpa: "1.70" };
  return { grade: "F", gpa: "0.00" };
}

const marksSchema = z.array(
  z.object({
    studentId: z.string(),
    name: z.string(),
    rollOrEmpId: z.string(),
    sessional: z.coerce.number().min(0, "Min 0").max(20, "Sessional max 20"),
    midTerm: z.coerce.number().min(0, "Min 0").max(30, "Mid-Term max 30"),
    finalTerm: z.coerce.number().min(0, "Min 0").max(50, "Final-Term max 50"),
  })
);

export default function TeacherResultsPage() {
  const queryClient = useQueryClient();
  const [selectedCourseId, setSelectedCourseId] = useState("");
  const [rows, setRows] = useState([]);
  const [validationError, setValidationError] = useState("");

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

  const courses = coursesData?.courses || [];

  useEffect(() => {
    if (courses.length > 0 && !selectedCourseId) {
      setSelectedCourseId(courses[0]._id);
    }
  }, [courses, selectedCourseId]);

  const { data: existingResultsData } = useQuery({
    queryKey: ["course-results", selectedCourseId],
    queryFn: () => apiFetch(`/api/results?courseId=${selectedCourseId}`),
    enabled: !!selectedCourseId,
  });

  useEffect(() => {
    const course = courses.find((c) => c._id === selectedCourseId);
    if (!course) return;

    const existingMap = {};
    (existingResultsData?.results || []).forEach((r) => {
      const stId = r.studentId?._id || r.studentId;
      existingMap[stId] = r;
    });

    setRows(
      course.students.map((st) => {
        const prev = existingMap[st._id];
        return {
          studentId: st._id,
          name: st.name,
          rollOrEmpId: st.rollOrEmpId,
          sessional: prev ? prev.sessional : 0,
          midTerm: prev ? prev.midTerm : 0,
          finalTerm: prev ? prev.finalTerm : 0,
        };
      })
    );
  }, [selectedCourseId, courses, existingResultsData]);

  const handleInputChange = (studentId, field, value) => {
    setValidationError("");
    setRows((prev) =>
      prev.map((row) =>
        row.studentId === studentId ? { ...row, [field]: value } : row
      )
    );
  };

  const saveMutation = useMutation({
    mutationFn: (validatedRows) => {
      const course = courses.find((c) => c._id === selectedCourseId);
      return apiFetch("/api/results", {
        method: "POST",
        body: JSON.stringify({
          courseId: selectedCourseId,
          semester: course?.semester || 1,
          results: validatedRows,
        }),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["course-results", selectedCourseId],
      });
    },
  });

  const handleSave = () => {
    setValidationError("");
    const parsed = marksSchema.safeParse(rows);
    if (!parsed.success) {
      setValidationError(
        `${parsed.error.issues[0].message} (Check Sessional ≤ 20, Mid ≤ 30, Final ≤ 50)`
      );
      return;
    }
    saveMutation.mutate(parsed.data);
  };

  if (meLoading) {
    return <div className="p-8 text-slate-600">Loading Faculty Portal...</div>;
  }

  return (
    <main className="max-w-5xl mx-auto p-6 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Select Course for Grading</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="max-w-md space-y-1.5">
            <Label>Assigned Course</Label>
            <select
              value={selectedCourseId}
              onChange={(e) => setSelectedCourseId(e.target.value)}
              className="w-full h-9 px-3 rounded-md border border-slate-300 bg-white text-sm text-slate-800"
            >
              {courses.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.courseCode} — {c.title} (Sem {c.semester})
                </option>
              ))}
            </select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Student Marks &amp; Auto GPA Sheet</CardTitle>
          <Button
            onClick={handleSave}
            disabled={saveMutation.isPending || rows.length === 0}
          >
            {saveMutation.isPending ? "Saving..." : "Save Marks & GPA"}
          </Button>
        </CardHeader>
        <CardContent>
          {validationError && (
            <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-600 text-sm border border-red-200">
              {validationError}
            </div>
          )}

          {saveMutation.isError && (
            <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-600 text-sm border border-red-200">
              {saveMutation.error.message}
            </div>
          )}

          {saveMutation.isSuccess && (
            <div className="mb-4 p-3 rounded-lg bg-green-50 text-green-700 text-sm border border-green-200">
              Marks &amp; GPA saved successfully!
            </div>
          )}

          {rows.length === 0 ? (
            <p className="text-sm text-slate-500">
              No students enrolled in this course.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Roll No</TableHead>
                  <TableHead>Student Name</TableHead>
                  <TableHead className="w-28">Sessional (20)</TableHead>
                  <TableHead className="w-28">Mid-Term (30)</TableHead>
                  <TableHead className="w-28">Final (50)</TableHead>
                  <TableHead>Total (100)</TableHead>
                  <TableHead>Grade</TableHead>
                  <TableHead>GPA</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((row) => {
                  const total =
                    Number(row.sessional || 0) +
                    Number(row.midTerm || 0) +
                    Number(row.finalTerm || 0);
                  const { grade, gpa } = getGradePreview(total);

                  return (
                    <TableRow key={row.studentId}>
                      <TableCell className="font-semibold">
                        {row.rollOrEmpId}
                      </TableCell>
                      <TableCell>{row.name}</TableCell>
                      <TableCell>
                        <Input
                          type="number"
                          min="0"
                          max="20"
                          value={row.sessional}
                          onChange={(e) =>
                            handleInputChange(
                              row.studentId,
                              "sessional",
                              e.target.value
                            )
                          }
                        />
                      </TableCell>
                      <TableCell>
                        <Input
                          type="number"
                          min="0"
                          max="30"
                          value={row.midTerm}
                          onChange={(e) =>
                            handleInputChange(
                              row.studentId,
                              "midTerm",
                              e.target.value
                            )
                          }
                        />
                      </TableCell>
                      <TableCell>
                        <Input
                          type="number"
                          min="0"
                          max="50"
                          value={row.finalTerm}
                          onChange={(e) =>
                            handleInputChange(
                              row.studentId,
                              "finalTerm",
                              e.target.value
                            )
                          }
                        />
                      </TableCell>
                      <TableCell className="font-bold">{total}</TableCell>
                      <TableCell>
                        <Badge
                          variant={grade === "F" ? "destructive" : "default"}
                        >
                          {grade}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-semibold text-emerald-700">
                        {gpa}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </main>
  );
}