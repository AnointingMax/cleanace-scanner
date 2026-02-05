import { type ReactNode } from "react";
import DataTable, { type TableProps } from "react-data-table-component";
import { useSearchParams } from "react-router-dom";
import { cn } from "@/lib/utils";
import Loader from "./Loader";
import merge from "lodash.merge";

interface CustomDataTableProps<T> extends TableProps<T> {
   children?: ReactNode;
   containerClassName?: string;
   alterParams?: boolean;
}

const CustomDataTable = <T,>({
   children,
   containerClassName,
   customStyles,
   ...props
}: CustomDataTableProps<T>) => {
   const [searchParams] = useSearchParams();

   const perPage = parseInt(searchParams.get("per_page") || "15");

   const defaultStyles = {
      table: {
         style: {
            ...(!!props?.data?.length && { border: "1px solid #EAEBF0" }),
            borderRadius: 10,
            marginBottom: "4rem",
            backgroundColor: "transparent",
            overflow: "auto",
            "&>div": { backgroundColor: "transparent" },
         },
      },
      rows: {
         style: {
            fontSize: "0.875rem",
            fontWeight: 500,
            color: "#3B4555",
            backgroundColor: "#FFFFFFF6",
            borderBottom: "1px solid #EAEBF0",
            paddingBlock: "1.15rem",
         },
      },
      headRow: {
         style: {
            fontSize: "0.875rem",
            fontWeight: 500,
            color: "#596780",
            backgroundColor: "#FFFFFFF6",
         },
      },
   }

   const mergedStyles = merge({}, defaultStyles, customStyles);

   return (
      <div
         className={cn(
            "table-responsive flex w-full flex-col overflow-x-scroll",
            containerClassName,
         )}
      >
         <DataTable
            progressComponent={<Loader />}
            paginationPerPage={perPage}
            customStyles={mergedStyles}
            {...props}
         />
         {children}
      </div>
   );
};

export default CustomDataTable;