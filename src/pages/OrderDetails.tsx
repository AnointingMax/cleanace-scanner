import { getCustomer, getOrder, getOrderGarments, type TGarment, type TOrder } from "@/api";
import { CustomDataTable, PrintTags } from "@/components";
import { Button } from "@/components/ui/button";
import { storeKeys } from "@/lib/constants";
import { attachGarmentTypes, extractGarments, padBarcodeID, returnColors } from "@/lib/utils";
import { useSuspenseQueries, useQuery } from "@tanstack/react-query";
import { format, fromUnixTime } from "date-fns";
import { ArrowLeft } from "lucide-react";
import type { TableColumn } from "react-data-table-component";
import { useNavigate, useParams } from "react-router-dom";

const OrderDetails = () => {
   const { store, orderID } = useParams();

   const [{ data: rawOrders }, { data: rawGarments }] = useSuspenseQueries({
      queries: [
         {
            queryKey: ["order", orderID, store],
            queryFn: () => getOrder({ orderID, store }),
         },
         {
            queryKey: ["order-garments", orderID, store],
            queryFn: () => getOrderGarments({ orderID, store }),
         },
      ],
   });

   const order = rawOrders.Orders.at(0)!;

   if (!order) throw new Error(`Order ${orderID} not found at ${storeKeys[store!].name}`);

   const garments = rawGarments.garments!;

   const { data: rawCustomer } = useQuery({
      queryKey: ["customer", order?.customerID],
      queryFn: () => getCustomer({ customerID: order?.customerID, store }),
      enabled: !!order?.customerID
   });

   const customerName = rawCustomer?.Name;

   const enrichedGarments = attachGarmentTypes({
      summary: order.summary,
      garments,
      customerName: customerName!
   });

   const columns: TableColumn<TGarment>[] = [
      {
         name: "Garment ID",
         selector: (row) => padBarcodeID(row.barcodeID, store!),
         width: "130px",
      },
      {
         name: "Type",
         selector: (row) => row.type,
         grow: 1.25
      },
      {
         name: "Color",
         selector: (row) => returnColors(row.color1, row.color2),
      },
      {
         name: "Action",
         cell: (row, index) => <PrintTags garments={[row]} order={order} serialNumber={index} />,
         width: "100px",
         compact: true
      },
   ];

   return (
      <div className="h-dvh bg-[#f1f2f6] flex items-center justify-center">
         <div className="bg-white py-8 px-4 w-full max-w-200 max-h-[75vh] overflow-y-scroll border border-gray-150 rounded-md grid gap-6">
            <Header garments={enrichedGarments} order={order} />
            <CustomerInfo garmentNumber={enrichedGarments.length} order={order} customerID={order.customerID} />
            <CustomDataTable columns={columns} data={enrichedGarments} />
            <div className="flex justify-center">
               <PrintTags garments={enrichedGarments} order={order} buttonText="Print All" />
            </div>
         </div>
      </div>
   );
};

const Header = ({ garments, order }: { garments: TGarment[]; order: TOrder; }) => {
   const navigate = useNavigate();
   const { orderID } = useParams();

   return (
      <div className="flex items-center justify-between">
         <Button variant="ghost" className="py-1.5" onClick={() => navigate("/")}>
            <ArrowLeft />Back
         </Button>
         <p className="text-gray-600 font-semibold text-xl">#Order {orderID}</p>
         <PrintTags garments={garments} order={order} buttonText="Print All" />
      </div>
   );
};

const CustomerInfo = ({ garmentNumber, order, customerID }: { garmentNumber: number, order: TOrder, customerID: string | undefined; }) => {
   const { data: rawCustomer } = useQuery({
      queryKey: ["customer", customerID],
      queryFn: () => getCustomer({ customerID }),
      enabled: !!customerID
   });

   const name = rawCustomer?.Name;

   return (
      <div className="grid grid-cols-2 divide-x divide-y divide-gray-300 border border-gray-300 *:p-2" >
         <p className="text-gray-500">
            Customer: <span className="font-semibold text-black">{name}</span>
         </p>
         <p className="text-gray-500">
            Number of Garments: <span className="font-semibold text-black">{garmentNumber}</span>
         </p>
         <div className="text-gray-500">
            Garments Summary:
            <ul className="list-inside">
               {extractGarments(order.summary).map(({ count, name }, index) => (
                  <li className="font-semibold text-black" key={index}>{name} x {count}</li>
               ))}
            </ul>
         </div>
         <p className="text-gray-500">
            Date Created: <span className="font-semibold text-black">{format(fromUnixTime(Number(order.createdDate ?? 0)), "dd MMM")}</span>
         </p>
      </div>
   );
};


export default OrderDetails;