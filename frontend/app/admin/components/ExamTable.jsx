'use client';

import React, { useState, useEffect } from 'react';
import {
    flexRender,
    getCoreRowModel,
    useReactTable,
    getPaginationRowModel,
    getFilteredRowModel
} from "@tanstack/react-table";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Edit, Trash2, Eye, Plus } from 'lucide-react';

export default function ExamTable({ onEdit }) {
    const [data, setData] = useState([]);
    const [globalFilter, setGlobalFilter] = useState('');

    const fetchExams = async () => {
        try {
            const token = JSON.parse(localStorage.getItem('userInfo'))?.token;
            const res = await fetch('http://localhost:5000/api/admin/exams', {
                headers: { Authorization: `Bearer ${token}` }
            });
            const json = await res.json();
            if (json.success) setData(json.exams);
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => {
        fetchExams();
    }, []);

    const toggleStatus = async (id, currentStatus) => {
        try {
            const token = JSON.parse(localStorage.getItem('userInfo'))?.token;
            await fetch(`http://localhost:5000/api/admin/exams/${id}/status`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ is_published: !currentStatus })
            });
            fetchExams(); // Refresh
        } catch (err) {
            console.error(err);
        }
    }

    const handleDelete = async (id) => {
        if (!confirm("Delete this exam?")) return;
        try {
            const token = JSON.parse(localStorage.getItem('userInfo'))?.token;
            await fetch(`http://localhost:5000/api/admin/exams/${id}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchExams();
        } catch (err) {
            console.error(err);
        }
    }

    const columns = [
        {
            accessorKey: "title",
            header: "Exam Title",
            cell: ({ row }) => <span className="font-medium text-gray-900">{row.original.title}</span>
        },
        {
            accessorKey: "parts_count",
            header: "Parts",
            cell: ({ row }) => <span>{row.original.parts_count}/7</span>
        },
        {
            accessorKey: "duration",
            header: "Duration",
            cell: ({ row }) => <span>{row.original.duration} mins</span>
        },
        {
            accessorKey: "is_published",
            header: "Status",
            cell: ({ row }) => (
                <Badge
                    variant={row.original.is_published ? "success" : "secondary"}
                    className={`cursor-pointer ${row.original.is_published ? 'bg-green-100 text-green-800 hover:bg-green-200' : 'bg-gray-100 text-gray-800 hover:bg-gray-200'}`}
                    onClick={() => toggleStatus(row.original._id, row.original.is_published)}
                >
                    {row.original.is_published ? "Published" : "Draft"}
                </Badge>
            )
        },
        {
            id: "actions",
            header: "Actions",
            cell: ({ row }) => (
                <div className="flex gap-2">
                    <Button variant="ghost" size="icon" onClick={() => onEdit(row.original._id)}>
                        <Edit className="h-4 w-4 text-blue-600" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(row.original._id)}>
                        <Trash2 className="h-4 w-4 text-red-600" />
                    </Button>
                </div>
            )
        }
    ];

    const table = useReactTable({
        data,
        columns,
        getCoreRowModel: getCoreRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        state: { globalFilter },
        onGlobalFilterChange: setGlobalFilter
    });

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center">
                <Input
                    placeholder="Search exams..."
                    value={globalFilter ?? ""}
                    onChange={(e) => setGlobalFilter(e.target.value)}
                    className="max-w-sm"
                />
                <Button><Plus className="mr-2 h-4 w-4" /> New Exam</Button>
            </div>

            <div className="rounded-md border bg-white">
                <Table>
                    <TableHeader>
                        {table.getHeaderGroups().map((headerGroup) => (
                            <TableRow key={headerGroup.id}>
                                {headerGroup.headers.map((header) => (
                                    <TableHead key={header.id}>
                                        {flexRender(header.column.columnDef.header, header.getContext())}
                                    </TableHead>
                                ))}
                            </TableRow>
                        ))}
                    </TableHeader>
                    <TableBody>
                        {table.getRowModel().rows.length ? (
                            table.getRowModel().rows.map((row) => (
                                <TableRow key={row.id}>
                                    {row.getVisibleCells().map((cell) => (
                                        <TableCell key={cell.id}>
                                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                        </TableCell>
                                    ))}
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell colSpan={columns.length} className="h-24 text-center">
                                    No exams found.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
}
