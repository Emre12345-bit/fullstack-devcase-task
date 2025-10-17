"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ColumnDef } from "@tanstack/react-table";
import {
  CheckCircleIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  XCircleIcon,
  PencilIcon,
  Trash2Icon,
} from "lucide-react";
import Image from "next/image";

type RowUser = User & { children?: User[] };

interface UsersColumnsProps {
  onEdit?: (user: RowUser) => void;
  onDelete?: (user: RowUser) => void;
  isAdmin?: boolean;
}

export default function usersColumns({ onEdit, onDelete, isAdmin = false }: UsersColumnsProps = {}): ColumnDef<RowUser>[] {
  const columns: ColumnDef<RowUser>[] = [
    {
      id: "select",
      size: 10,
      header: ({ table }) => (
        <Checkbox
          checked={table.getIsAllRowsSelected()}
          onCheckedChange={(checked) => table.toggleAllRowsSelected(!!checked)}
          aria-label="Select all"
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(checked) => row.toggleSelected(!!checked)}
          aria-label="Select row"
        />
      ),
    },
    {
      id: "expander",
      header: "",
      size: 24,
      cell: ({ row }) => {
        const canExpand =
          row.getCanExpand?.() ??
          Boolean((row.original as RowUser).children?.length);
        if (!canExpand) return null;
        return (
          <Button
            size="icon"
            variant="ghost"
            onClick={row.getToggleExpandedHandler?.()}
            className="p-0 h-6 w-6"
            aria-label={row.getIsExpanded?.() ? "Collapse" : "Expand"}
          >
            {row.getIsExpanded?.() ? (
              <ChevronDownIcon className="size-4" />
            ) : (
              <ChevronRightIcon className="size-4" />
            )}
          </Button>
        );
      },
    },
    {
      accessorKey: "user",
      header: "User",
      minSize: 300,
      cell: ({ row }) => {
        return (
          <div
            className="flex items-center gap-2"
            style={{ paddingLeft: (row.depth ?? 0) * 16 }}
          >
            <Image
              src={row.original.avatarUrl}
              alt={row.original.fullName}
              width={48}
              height={48}
              className="rounded-full size-12 object-cover"
            />
            <div>
              <p className="font-bold">{row.original.fullName}</p>
              <p className="text-sm text-muted-foreground">
                {row.original.email}
              </p>
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: "role",
      header: "Role",
      cell: ({ row }) => row.original.role,
    },
    {
      accessorKey: "isActive",
      header: "Status",
      cell: ({ row }) => {
        return row.original.isActive ? (
          <Badge
            className="w-30 py-2 font-semibold text-sm bg-[#89D2331A] text-[#89D233]"
            variant="default"
          >
            <CheckCircleIcon className="size-4!" />
            Active
          </Badge>
        ) : (
          <Badge
            className="w-30 py-2 font-semibold text-sm bg-[#F272771A] text-[#F27277]"
            variant="destructive"
          >
            <XCircleIcon className="size-4!" />
            Inactive
          </Badge>
        );
      },
    },
  ];

  // Add actions column only for admins
  if (isAdmin) {
    columns.push({
      id: "actions",
      header: "Actions",
      cell: ({ row }) => {
        return (
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onEdit?.(row.original)}
              className="hover:bg-blue-50 hover:text-blue-600 hover:border-blue-600"
            >
              <PencilIcon className="mr-1 h-4 w-4" />
              Güncelle
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onDelete?.(row.original)}
              className="hover:bg-red-50 hover:text-red-600 hover:border-red-600"
            >
              <Trash2Icon className="mr-1 h-4 w-4" />
              Sil
            </Button>
          </div>
        );
      },
    });
  }

  return columns;
}
