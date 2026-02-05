import type { TGarment, TOrder } from '@/api';
import { useRef } from 'react';
import { useReactToPrint } from 'react-to-print';
import { Button } from './ui/button';
import { format, fromUnixTime } from "date-fns";
import { padBarcodeID, returnColors } from '@/lib/utils';

type Props = {
   garments: TGarment[];
   order: TOrder;
   buttonText?: string;
   serialNumber?: number;
}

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
   )
}


const PrintTag = ({ garment, order, serialNumber }: { garment: TGarment, order: TOrder, serialNumber: number }) => {
   return (
      <div className='text-center grid mb-10'>
         <img
            src={`https://mobiledemand-barcode.azurewebsites.net/barcode/image?content=${padBarcodeID(garment.barcodeID)}&size=200&symbology=CODE_128&format=png&text=true`}
            alt=""
            className='mx-auto w-37.5 h-15'
         />
         <p className="font-bold">{order.id}</p>
         <p className="font-bold">{serialNumber}/{order.pieces}</p>
         {/* <p className="font-semibold">TYPE</p> */}
         <p className="font-semibold capitalize">{returnColors(garment.color1, garment.color2)}</p>
         <p className="font-semibold capitalize">{garment.notes}</p>
         <p className="font-semibold capitalize">
            {format(fromUnixTime(Number(order.createdDate)), "dd MMM")} / {format(fromUnixTime(Number(order.deliveryDate)), "dd MMM")}
         </p>
      </div>
   );
};

export default PrintTags