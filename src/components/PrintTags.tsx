import type { TGarment, TOrder } from '@/api';
import { useRef } from 'react';
import { useReactToPrint } from 'react-to-print';
import { Button } from './ui/button';
import { format, fromUnixTime } from "date-fns";
import { padBarcodeID, returnColors } from '@/lib/utils';
import { useParams } from 'react-router-dom';

type Props = {
   garments: TGarment[];
   order: TOrder;
   buttonText?: string;
   serialNumber?: number;
};

const PrintTags = ({ garments, order, serialNumber, buttonText = "Print" }: Props) => {
   const printRef = useRef<HTMLDivElement>(null);

   const triggerPrint = useReactToPrint({
      contentRef: printRef,
      documentTitle: `Order-${order.id}`,
   });

   return (
      <>
         <Button className="py-2 w-fit" onClick={triggerPrint}>{buttonText}</Button>
         <div ref={printRef}
            className='hidden print:block'
         >
            {garments.map((garment, index) => (
               <PrintTag
                  key={garment.barcodeID}
                  garment={garment}
                  order={order}
                  serialNumber={(serialNumber ?? index) + 1}
               />
            ))}
         </div>
      </>
   );
};


const PrintTag = ({ garment, order, serialNumber }: { garment: TGarment, order: TOrder, serialNumber: number; }) => {
   const { store } = useParams();

   return (
      <div>
         <div className='border-b-2 border-black'>
            <div className='text-center grid mb-5 pb-3 max-w-37.5 mx-auto'>
               <img
                  src={`https://barcode.tec-it.com/barcode.ashx?data=${padBarcodeID(garment.barcodeID, store!)}&translate-esc=on&imagetype=Jpg&download=true`}
                  alt=""
                  className='mx-auto w-45 h-20'
               />
               <p className="font-bold text-3xl">{order.id}</p>
               <p className="font-bold text-xl">{serialNumber}/{order.pieces}</p>
               <p className="font-semibold">{garment.type}</p>
               <p className="font-semibold text-sm">{garment.customerName}</p>
               <p className="font-semibold text-xl capitalize">{returnColors(garment.color1, garment.color2)}</p>
               <p className="font-semibold text-xl capitalize">{garment.notes}</p>
               <p className="font-semibold text-2xl capitalize">
                  {format(fromUnixTime(Number(order.deliveryDate)), "dd MMM")}
               </p>
            </div>
         </div>
         <div className='border-b-2 border-black'>
            <div className='text-center grid mb-8 pb-3 max-w-37.5 mx-auto'>
               <p className="font-semibold text-xl capitalize">{order.id}</p>
               <p className="font-semibold text-xl capitalize">{serialNumber} / {order.pieces}</p>
               <p className="font-semibold text-2xl capitalize">{format(fromUnixTime(Number(order.deliveryDate)), "dd MMM")}</p>
            </div>
         </div>
      </div>
   );
};

export default PrintTags;
