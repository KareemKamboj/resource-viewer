"use client";

import * as React from "react";
import { ColumnDef, flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table";
import { formatDistanceToNow } from "date-fns";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { db } from "@/lib/firebase"; // firebase config
import { collection, onSnapshot, query, orderBy } from "firebase/firestore";
import { Timestamp } from "firebase/firestore";

type Resource = {
  id: string;
  resourceType: string;
  createdTime: string; // ISO string from Firestore
  fetchTime: string;   // ISO string from Firestore
  humanReadableStr?: string;
  aiSummary?: string;
  [key: string]: any; // catch-all for other fields
};

export function ResourceTable() {
  const [data, setData] = React.useState<Resource[]>([]);
  const [selected, setSelected] = React.useState<Resource | null>(null);

  // Subscribe to Firestore
React.useEffect(() => {
  // Create a query on the 'resources' collection, ordered by createdTime descending
  const q = query(collection(db, "resources"), orderBy("createdTime", "desc"));

  // Subscribe to real-time updates
  const unsub = onSnapshot(q, (snapshot) => {
      console.log("Firestore snapshot docs:", snapshot.docs);
      const docs = snapshot.docs.map((doc) => {
        const data = doc.data() as any;

        // Convert Firestore Timestamp fields to ISO strings
        const createdTime =
          data.createdTime && typeof data.createdTime.toDate === "function"
            ? data.createdTime.toDate().toISOString()
            : data.createdTime;

        const fetchTime =
          data.fetchTime && typeof data.fetchTime.toDate === "function"
            ? data.fetchTime.toDate().toISOString()
            : data.fetchTime;

        return {
          id: doc.id,
          ...data,
          createdTime,
          fetchTime,
        };
      }) as Resource[];

      console.log("Fetched resources:", docs); // Debug: check data in console
      setData(docs);
    },
    (error) => {
      console.error("Error fetching resources:", error);
      setData([]); // fallback to empty
    }
  );

  // Clean up subscription on unmount
  return () => unsub();
}, []);

  // Define columns
  const columns = React.useMemo<ColumnDef<Resource>[]>(
    () => [
      {
        header: "Resource Type",
        accessorKey: "resourceType",
      },
      {
        header: "Created Time",
        accessorKey: "createdTime",
        cell: ({ getValue }) => {
          const date = new Date(getValue() as string);
          return date.toLocaleString();
        },
      },
      {
        header: "Fetch Time",
        accessorKey: "fetchTime",
        cell: ({ getValue }) => {
          const date = new Date(getValue() as string);
          return formatDistanceToNow(date, { addSuffix: true });
        },
      },
    ],
    []
  );

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <div className="space-y-4">
      {/* Data Table */}
      <Table>
        <TableHeader>
          {table.getHeaderGroups().map((hg) => (
            <TableRow key={hg.id}>
              {hg.headers.map((header) => (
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
              <TableRow
                key={row.id}
                className="cursor-pointer hover:bg-muted"
                onClick={() => setSelected(row.original)}
              >
                {row.getVisibleCells().map((cell) => (
                  <TableCell key={cell.id}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={columns.length} className="text-center">
                No resources found
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>

      {/* Slide-over details panel */}
      <Sheet open={!!selected} onOpenChange={() => setSelected(null)}>
        <SheetContent side="right">
          <SheetHeader>
            <SheetTitle>Resource Details</SheetTitle>
            <SheetDescription>
              Extra information about the selected resource.
            </SheetDescription>
          </SheetHeader>
          {selected && (
            <div className="mt-4 space-y-2">
              <p><strong>Resource Type:</strong> {selected.resourceType}</p>
              <p><strong>Created Time:</strong> {new Date(selected.createdTime).toLocaleString()}</p>
              <p><strong>Fetch Time:</strong> {formatDistanceToNow(new Date(selected.fetchTime), { addSuffix: true })}</p>
              <p><strong>Human Readable:</strong> {selected.humanReadableStr ?? "—"}</p>
              <p><strong>AI Summary:</strong> {selected.aiSummary ?? "—"}</p>

              {/* Debug: show raw JSON */}
              <pre className="bg-muted p-2 rounded text-xs">
                {JSON.stringify(selected, null, 2)}
              </pre>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
